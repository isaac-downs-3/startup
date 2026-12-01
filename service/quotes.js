// The current price of every company in the sample data, and the price-driven
// metrics that follow from it. While the US market is open, prices come from
// Finnhub. While it's closed, or if Finnhub can't be reached, prices move by
// simulated amounts so the screener still updates, and every move says which.
const { rows } = require('./screenerData');

// finnhubConfig.json is gitignored and copied to the server by deployService.sh,
// like dbConfig.json. Without it, every price move is simulated.
let apiKey = null;
try {
  apiKey = require('./finnhubConfig.json').apiKey || null;
} catch {
  apiKey = null;
}
if (!apiKey) console.log('No Finnhub key in finnhubConfig.json, so prices will be simulated');

const tickMs = 2500; // One price move (or one Finnhub quote) every 2.5 seconds
const statusMs = 60 * 1000; // Ask Finnhub whether the market is open once a minute
const refillMs = 5 * 60 * 1000; // Reload every quote at most every five minutes
const simulatedMove = 0.03; // A simulated move is up to 1.5% either way

// The metrics computed from price, and how each one changes when the price is
// multiplied by `ratio`. Their formulas are on the Metrics page.
const priceDriven = {
  pe: (value, ratio) => value * ratio, // price ÷ eps_ttm
  market_cap: (value, ratio) => value * ratio, // price × sharesOutstanding
  dividend_yield: (value, ratio) => value / ratio, // dividendsPerShare ÷ price
};

// Companies that split after the sample data's date. Their real price is on the new
// share count but the sample per-share figures aren't, so the metrics that mix the
// two would be wrong by the split ratio.
const splitSince = {
  NFLX: 'Netflix split 10-for-1 in November 2025, after the sample data date, so its sample per-share figures no longer match the real price',
};

// ticker -> { price, source, time, real }. Starts at the sample data's closing prices.
// `real` is set once a price has come from Finnhub, and stays set through simulated
// moves from that price.
const current = new Map(
  rows
    .filter((row) => row.price !== null)
    .map((row) => [row.ticker, { price: row.price, source: 'sample', time: null, real: false }])
);
const tickers = [...current.keys()];

let marketOpen = null; // null until Finnhub has answered
let finnhubWorking = Boolean(apiKey);
let lastRefill = 0;
let nextTicker = 0;
let onEvent = null;
let timers = [];
let busy = false;

// Real quotes while the market is open and Finnhub answers; otherwise simulated.
function source() {
  return apiKey && finnhubWorking && marketOpen ? 'finnhub' : 'simulated';
}

// What clients are told. While Finnhub hasn't yet said whether the market is open,
// the source is null rather than 'simulated', so the screener doesn't claim
// Finnhub is unavailable when it is only being asked.
function status() {
  const checking = Boolean(apiKey) && finnhubWorking && marketOpen === null;
  return { marketOpen, source: checking ? null : source() };
}

// The price-driven metric values at the current price, computed from the sample
// row's values at its own price. A missing value stays missing.
function pricedValues(row) {
  const { price, real } = current.get(row.ticker);
  const ratio = price / row.price;
  const split = real && splitSince[row.ticker];
  const values = {};
  for (const [id, move] of Object.entries(priceDriven)) {
    const value = row.values[id];
    if (typeof value !== 'number') values[id] = value;
    else values[id] = split ? { missing: split } : move(value, ratio);
  }
  return values;
}

// A copy of a sample row at the current price. Rows without a price are unchanged.
function priced(row) {
  const now = current.get(row.ticker);
  if (!now) return row;
  return { ...row, price: now.price, values: { ...row.values, ...pricedValues(row) } };
}

function quoteFor(ticker) {
  const row = rows.find((r) => r.ticker === ticker);
  const { price, source, time } = current.get(ticker);
  return { ticker, price, values: pricedValues(row), source, time };
}

// Every company's current price and price-driven metrics, for a client that just connected.
function snapshot() {
  return { type: 'snapshot', ...status(), quotes: tickers.map(quoteFor) };
}

function setPrice(ticker, price, source) {
  const real = source === 'finnhub' || current.get(ticker).real;
  current.set(ticker, { price, source, time: new Date().toISOString(), real });
}

// Record a new price and tell the listener about it.
function move(ticker, price, source) {
  setPrice(ticker, price, source);
  onEvent?.({ type: 'quote', ...quoteFor(ticker) });
}

// A Finnhub API call. The key goes in a header, never in the URL, and is never logged.
async function finnhub(path) {
  const response = await fetch(`https://finnhub.io/api/v1${path}`, {
    headers: { 'X-Finnhub-Token': apiKey },
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Finnhub answered ${response.status}`);
  return response.json();
}

// Finnhub quotes a symbol it doesn't know as 0, so only a positive price counts.
async function fetchPrice(ticker) {
  const quote = await finnhub(`/quote?symbol=${encodeURIComponent(ticker)}`);
  return typeof quote.c === 'number' && quote.c > 0 ? quote.c : null;
}

// Note a Finnhub failure once, then fall back to simulated moves until the next status check.
function finnhubFailed(err) {
  if (finnhubWorking) console.log(`Finnhub request failed, simulating prices for now: ${err.message}`);
  finnhubWorking = false;
}

async function checkMarket() {
  if (!apiKey) return;
  const before = JSON.stringify(status());
  try {
    const answer = await finnhub('/stock/market-status?exchange=US');
    marketOpen = Boolean(answer.isOpen);
    finnhubWorking = true;
  } catch (err) {
    finnhubFailed(err);
  }
  if (JSON.stringify(status()) !== before) onEvent?.({ type: 'status', ...status() });
}

// Load the last real price of every company, so the screener starts from real
// prices even while the market is closed. Then send everyone the new snapshot.
async function refill() {
  if (!apiKey || Date.now() - lastRefill < refillMs) return;
  lastRefill = Date.now();
  try {
    for (const ticker of tickers) {
      const price = await fetchPrice(ticker);
      if (price !== null) setPrice(ticker, price, 'finnhub');
    }
    onEvent?.(snapshot());
  } catch (err) {
    finnhubFailed(err);
  }
}

// One step of the feed: the next company's real quote, or a simulated move. Either
// way the companies take turns, so each one updates once every 12 ticks (30 s).
async function tick() {
  if (busy) return;
  busy = true;
  try {
    const ticker = tickers[nextTicker++ % tickers.length];
    if (source() === 'finnhub') {
      const price = await fetchPrice(ticker);
      if (price !== null && price !== current.get(ticker).price) move(ticker, price, 'finnhub');
    } else {
      const before = current.get(ticker).price;
      const price = Math.round(before * (1 + (Math.random() - 0.5) * simulatedMove) * 100) / 100;
      move(ticker, price, 'simulated');
    }
  } catch (err) {
    finnhubFailed(err);
  } finally {
    busy = false;
  }
}

// Run the feed, sending each event ({ type: 'quote' | 'snapshot' | 'status' }) to
// `listener`. It only needs to run while someone is watching. Returns a stop function.
function startFeed(listener) {
  stopFeed();
  onEvent = listener;
  checkMarket().then(refill);
  timers = [setInterval(tick, tickMs), setInterval(checkMarket, statusMs)];
  return stopFeed;
}

function stopFeed() {
  timers.forEach(clearInterval);
  timers = [];
  onEvent = null;
}

module.exports = { priced, snapshot, status, startFeed, stopFeed };

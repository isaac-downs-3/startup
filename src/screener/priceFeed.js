import { formatValue } from './format';

// The service pushes each price move over the WebSocket with the price-driven
// metrics (P/E, market cap, dividend yield) already recomputed. These helpers
// apply a move to a screener row and describe it for the Live updates list.

// A copy of the row with the quote's price and values. A value that is missing
// for the same reason as before keeps its old object, so it doesn't count as changed.
export function applyQuote(row, quote) {
  const values = { ...row.values };
  for (const [id, value] of Object.entries(quote.values)) {
    const before = values[id];
    const sameMissing =
      typeof value === 'object' && typeof before === 'object' && value?.missing === before?.missing;
    if (!sameMissing) values[id] = value;
  }
  return { ...row, price: quote.price, values };
}

// One entry for the Live updates list: the price move, what it did to P/E, which
// metrics changed (so the table can flash those cells), and where the price came from.
let nextId = 0;
export function describeMove(before, after, time, source) {
  const change = after.price / before.price - 1;
  const price = (row) => formatValue(row.price, 'currency per share');
  const pe = (row) => formatValue(row.values.pe, 'multiple');
  const hasPe = typeof before.values.pe === 'number' && typeof after.values.pe === 'number';
  const peText = hasPe ? `: Price / earnings ${pe(before)} → ${pe(after)}` : '';
  return {
    id: nextId++,
    time: time.toLocaleTimeString('en-US', { hour12: false }),
    kind: change < 0 ? 'down' : 'up',
    ticker: after.ticker,
    source,
    changed: Object.keys(after.values).filter((id) => after.values[id] !== before.values[id]),
    text: `${after.ticker} price ${price(before)} → ${price(after)} (${change < 0 ? '' : '+'}${(change * 100).toFixed(1)}%)${peText}`,
  };
}

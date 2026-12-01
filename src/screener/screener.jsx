import React from 'react';
import './screener.css';
import { NavLink } from 'react-router-dom';
import { ScreenerControls } from './screenerControls';
import { SaveSetupForm } from './saveSetupForm';
import { DataSource } from './dataSource';
import { ScreenerTable } from './screenerTable';
import { LiveUpdates } from './liveUpdates';
import { getMetrics, getScreener, getWatchlist, saveWatchlist } from '../service';
import { defaultSetup, readSetup, saveSetup } from './setupStore';
import { applyQuote, describeMove } from './priceFeed';
import { LiveSocket } from './liveSocket';

// The screener loads its data once and passes it down to the parts that show it.
export function Screener() {
  const [metrics, setMetrics] = React.useState([]);
  const [rows, setRows] = React.useState([]);
  // Null until the saved setup loads, so the default never flashes or saves over it.
  const [setup, setSetup] = React.useState(null);
  const [filter, setFilter] = React.useState('');
  const [updates, setUpdates] = React.useState([]);
  const [paused, setPaused] = React.useState(false);
  const [connection, setConnection] = React.useState('connecting');
  const [market, setMarket] = React.useState({ marketOpen: null, source: null });
  const [error, setError] = React.useState('');

  // The socket's handler reads the latest rows and pause state through refs, so
  // neither a new price nor pausing reconnects the socket.
  const rowsRef = React.useRef(rows);
  rowsRef.current = rows;
  const pausedRef = React.useRef(paused);
  pausedRef.current = paused;
  // While paused, the newest quote for each company waits here until Resume.
  const held = React.useRef(new Map());

  // The setup as the service last had it, so loading it doesn't save it straight back.
  const savedSetup = React.useRef(null);

  React.useEffect(() => {
    const showError = (err) => setError(err.message);
    getMetrics().then(setMetrics).catch(showError);
    getScreener().then(setRows).catch(showError);
    // If the saved setup can't load, start from the default so the screener still works.
    readSetup()
      .catch((err) => {
        showError(err);
        return defaultSetup;
      })
      .then((loaded) => {
        savedSetup.current = loaded;
        setSetup(loaded);
      });
  }, []);

  // Save each change the user makes to the setup.
  React.useEffect(() => {
    if (!setup || setup === savedSetup.current) return;
    savedSetup.current = setup;
    saveSetup(setup).catch((err) => setError(err.message));
  }, [setup]);

  // Once the rows are loaded, connect to the service's live updates, and
  // disconnect when the screener closes. The service pushes every price move to
  // every open screener with its price-driven metrics recomputed, so the table
  // re-sorts and re-ranks the same way for everyone.
  const loaded = rows.length > 0;
  React.useEffect(() => {
    if (!loaded) return;
    const socket = new LiveSocket({ onMessage: receive, onStatus: setConnection });
    return () => socket.close();
  }, [loaded]);

  // Apply quotes to the rows they belong to. Companies that aren't on this
  // user's watchlist are ignored.
  function applyQuotes(quotes) {
    const byTicker = new Map(quotes.map((quote) => [quote.ticker, quote]));
    setRows((current) =>
      current.map((row) => (byTicker.has(row.ticker) ? applyQuote(row, byTicker.get(row.ticker)) : row))
    );
  }

  function receive(message) {
    if (message.type === 'snapshot' || message.type === 'status') {
      setMarket({ marketOpen: message.marketOpen, source: message.source });
    }
    if (message.type === 'snapshot') {
      if (pausedRef.current) message.quotes.forEach((quote) => held.current.set(quote.ticker, quote));
      else applyQuotes(message.quotes);
    } else if (message.type === 'quote') {
      const before = rowsRef.current.find((row) => row.ticker === message.ticker);
      if (!before) return;
      if (pausedRef.current) {
        held.current.set(message.ticker, message);
        return;
      }
      const after = applyQuote(before, message);
      rowsRef.current = rowsRef.current.map((row) => (row.ticker === after.ticker ? after : row));
      setRows(rowsRef.current);
      // The newest move goes on top; keep the last ten.
      setUpdates((current) => [describeMove(before, after, new Date(message.time), message.source), ...current].slice(0, 10));
    }
  }

  // Pause holds the table still. Resume catches up to the newest prices at once.
  function togglePause() {
    if (paused) {
      applyQuotes([...held.current.values()]);
      held.current.clear();
    }
    setPaused(!paused);
  }

  // Save the current setup to the user's watchlist. A setup with the same name,
  // ignoring case, is replaced in place and keeps its name. Returns the saved
  // name and whether it replaced one.
  async function saveNamedSetup(name) {
    const watchlist = await getWatchlist();
    const existing = watchlist.setups.find((s) => s.name.toLowerCase() === name.toLowerCase());
    const lastUsed = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD, local time
    const saved = { name: existing?.name ?? name, setup, lastUsed };
    const setups = existing
      ? watchlist.setups.map((s) => (s === existing ? saved : s))
      : [...watchlist.setups, saved];
    await saveWatchlist({ ...watchlist, setups });
    return { name: saved.name, replaced: Boolean(existing) };
  }

  return (
    <main id="screener">
      <h2>Screener</h2>
      <p>
        Every metric defined on the <NavLink to="/metrics">Metrics</NavLink> page, computed for every
        company on your watchlist. Choose which metrics to show as columns, then sort the companies on any
        one of them from the menu or by clicking its header. Switch to <b>Ranks</b> to see each company's
        position on every metric instead of its value, counted in the sort direction. A dash (&mdash;) is
        not zero: it means the value could not be computed because an input was missing, and it is never
        ranked. Your setup is saved, so the screener opens the way you left it.
      </p>
      <p>
        <i>
          Prices are live or simulated as marked; financial figures are sample data for illustration only.
          Not investment advice.
        </i>
      </p>

      {error && (
        <p className="alert alert-danger" role="alert">
          {error}
        </p>
      )}
      {setup && (
        <div className="controls-column">
          <ScreenerControls metrics={metrics} setup={setup} onChange={setSetup} filter={filter} onFilter={setFilter} />
          <SaveSetupForm onSave={saveNamedSetup} />
        </div>
      )}
      <DataSource />
      {setup && (
        <ScreenerTable
          metrics={metrics}
          setup={setup}
          onChange={setSetup}
          rows={rows}
          filter={filter}
          lastMove={updates[0]}
        />
      )}
      <LiveUpdates
        updates={updates}
        paused={paused}
        onPause={togglePause}
        connection={connection}
        market={market}
      />
    </main>
  );
}

import React from 'react';

const connectionText = {
  connecting: 'Connecting…',
  connected: 'Connected',
  reconnecting: 'Connection lost, reconnecting…',
  signedOut: 'Signed out',
};

// Where prices are coming from right now, as the service last reported it.
function marketText({ marketOpen, source }) {
  if (source === 'finnhub') return 'Market open: real quotes from Finnhub';
  if (marketOpen === false) return 'Market closed: simulated moves';
  if (source === 'simulated') return 'Finnhub unavailable: simulated moves';
  return 'Waiting for market status…';
}

export function LiveUpdates({ updates, paused, onPause, connection, market }) {
  const live = connection === 'connected' && !paused;
  const status = [connectionText[connection], connection === 'connected' && marketText(market)].filter(Boolean);
  if (paused) status.push('Paused');

  return (
    <section className="live-updates">
      <div className="live-header">
        <h3 className={live ? undefined : 'paused'}>Live updates</h3>
        <button className="btn btn-sm btn-outline-secondary" type="button" onClick={onPause}>
          {paused ? 'Resume' : 'Pause'}
        </button>
      </div>
      <p className="live-status" role="status">
        {status.join(' · ')}
      </p>
      <p>
        The server pushes every price move over a WebSocket to every open screener, with P/E, market cap,
        and dividend yield recomputed, so rows re-rank without a refresh. While the US market is open,
        prices are real Finnhub quotes and only move when a trade changes them. While it's closed, the server
        moves them by simulated amounts, each marked simulated.
      </p>
      <ul>
        {updates.length === 0 && <li>Waiting for the first price move&hellip;</li>}
        {updates.map((update) => (
          <li className={update.kind} key={update.id}>
            <time>{update.time}</time> &mdash; {update.text}{' '}
            <span className={`source-tag ${update.source}`}>{update.source === 'finnhub' ? 'Finnhub' : 'simulated'}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

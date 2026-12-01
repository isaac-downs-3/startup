import React from 'react';

export function DataSource() {
  return (
    <aside className="data-source">
      <h3>Data source</h3>
      <p>
        Prices are real quotes from <a href="https://finnhub.io/docs/api">Finnhub</a>, fetched by the
        server while the US market is open. While it's closed, the server moves them by simulated amounts,
        and Live updates marks each move with where it came from. Financial statement fields (earnings,
        revenue, debt, and so on) are sample data as of 2025-06-30, so P/E, market cap, and dividend yield
        combine a current price with those sample figures. A company that has split since then shows a
        dash for them.
      </p>
    </aside>
  );
}

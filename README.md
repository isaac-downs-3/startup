# Axon Trading House

[My Notes](notes.md)

[Live site](https://startup.axontradinghouse.click)

Axon Trading House is a proprietary trading firm buying and selling public securities: equities, options, and bonds. This application focuses on the research side of the business: defining the metrics that matter, then screening, ranking, and monitoring companies against them.

### Elevator pitch

Every stock screener hands you the same fixed list of numbers, computed some way you can't see. Analysts end up exporting to spreadsheets, rebuilding the metrics they actually care about, and re-sorting by hand every time a price moves. Axon Trading House flips that around. Every metric is **defined in the open**, on a Metrics page that shows its formula and the raw fields it is built from, so you know exactly what a number means before you rank on it. The screener lets you pick any set of those metrics as columns, filter the company list, and sort or rank on whichever one you care about. Prices and the metrics that depend on them update live as the market moves, so the ranking in front of you is the ranking right now, not the one from when the page loaded.

### Design

The application has two main views, reached from a navigation bar under the page header.

The **Screener** is a table with one row per company and one column per selected metric. Above it, a filter narrows the company list, a column picker chooses which metrics to show, a sort control picks the metric and direction, and a Values / Ranks toggle switches each cell between the metric's value and the company's rank on it. A dash means a value could not be computed (a missing input), which is different from zero.

The **Metrics** page is the dictionary behind the screener. Each row is one metric or raw data field: its display name, its identifier (for example `net_margin`), its kind (a computed metric, or a raw flow, stock, rate, or label field), its grain (annual or quarterly), and its coverage, meaning the share of companies that have a usable value. Opening a metric shows its formula and the raw fields it reads. Anything defined here can be chosen as a screener column.

A **Watchlist** page holds each user's saved tickers and saved screener setups, and an **About** page explains how metrics are built.

The sketches below are from the original options expected-value concept. The header, navigation, and ranked-table layout carried over into the metric screener.

**Template**

![Rough wireframe of the original screener concept](screener-sketch.png)

**Screener mockup**

![Mockup of the original options expected-value screener](screener-mockup.png)

This sequence shows what happens when a user opens the screener and the market moves underneath them.

```mermaid
sequenceDiagram
    actor Analyst
    participant Client as React Client
    participant Service as Axon Service
    participant Market as Finnhub
    participant DB as MongoDB

    Analyst->>Client: Log in
    Client->>Service: POST /api/auth/login
    Service->>DB: Verify credentials
    Service-->>Client: Auth cookie
    Client->>Service: GET /api/metrics
    Service-->>Client: Metric definitions
    Analyst->>Client: Choose columns and sort metric
    Client->>Service: GET /api/screener
    Service->>DB: Load watchlist and saved settings
    Service->>Market: Fetch quotes and financials
    Service->>Service: Compute metrics
    Service-->>Client: One row per company
    Client->>Analyst: Sort and rank on the chosen metric
    Market--)Service: Price moves
    Service--)Client: WebSocket metric update
    Client->>Analyst: Rows re-rank in place
```

### Key features

- Secure login over HTTPS, with each user's watchlist and settings stored server side
- A Metrics page that defines every metric in the open: name, identifier, kind, grain, coverage, formula, and the raw fields it is built from
- A screener where the user picks any set of defined metrics as columns and filters the company list
- Sorting and ranking on any metric, with a Values / Ranks toggle
- Missing values shown as a dash with the reason, never silently treated as zero
- Per-user watchlists and saved screener setups that persist between sessions and across devices
- Live price-driven metrics (such as price / earnings) pushed to every open client as prices move, so rankings re-sort without a refresh

### Technologies

I am going to use the required technologies in the following ways.

- **HTML** - Separate pages for login, the screener, the metrics dictionary, the watchlist, and about, structured with correct semantic elements: `header`, `nav`, `main`, and `footer` on every page, real `table` elements for the screener and the metric definitions, and `form`, `fieldset`, and `details`/`summary` for the controls and formula breakdowns.
- **CSS** - Styling the whole application. A dark trading-desk palette with negative values in red, an imported font, and a layout built on flexbox and grid so the screener stays readable on a phone by showing fewer metric columns. Live value changes are animated so the analyst can see what just moved.
- **React** - The frontend becomes a single page application built from components: a login form, the navigation bar, the screener controls, the screener table, the metrics table, and a metric detail view. React Router swaps between the views. Component state drives column selection, sorting, the Values / Ranks toggle, and re-rendering rows the moment new values arrive over the WebSocket.
- **Service** - A Node/Express backend providing these endpoints:
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/guest`, `DELETE /api/auth/logout`, `GET /api/auth/me` for accounts and sessions
  - `GET /api/metrics` returning every metric definition with its formula, kind, grain, and coverage
  - `GET /api/screener` returning every metric's value for each company on the user's watchlist. The browser sorts and ranks them, so a live price move can re-rank without another request.
  - `GET /api/watchlist` and `PUT /api/watchlist` for reading and updating the user's tickers and saved screener setups
  - `GET /api/screener/setup` and `PUT /api/screener/setup` for the screener's current columns, sort, and view
  - Third party: the About page calls [quote.cs260.click](https://quote.cs260.click) directly from the browser. The service gets stock prices from [Finnhub](https://finnhub.io/docs/api), whose API key stays on the server. Company financials are still sample data as of 2025-06-30.
- **DB/Login** - MongoDB stores user accounts with securely hashed passwords, each user's watchlist, and their saved screener setups. Users register and log in before reaching the screener; an unauthenticated visitor cannot load screener data or modify a watchlist.
- **WebSocket** - As prices move, the backend recomputes the price-driven metrics and pushes the updated values to every connected client. Rows re-rank live, so all open clients see the same ordering at the same time without polling or refreshing.

## 🚀 Specification Deliverable

For this deliverable I built out the full specification for Axon Trading House in this `README.md`.

- [x] I completed the prerequisites for this deliverable
- [x] Proper use of Markdown - Headings, bulleted and nested lists, a task list, bold and inline code, hyperlinks, a fenced Mermaid diagram, and an embedded image reference.
- [x] A concise and compelling elevator pitch - A single paragraph framing the problem (chains show price but not edge) and the fix (an expected value ranked screener that updates live).
- [x] Description of key features - Seven bullets covering login, the ranked screener grid, drill-down by expiration and spread, sortable strategy columns, persistent watchlists, live updates, and model-generated chains.
- [x] Description of how you will use each technology including your 3rd party API and use of WebSocket - A bullet per technology above. The 3rd party APIs are [Finnhub](https://finnhub.io/docs/api/quote) for stock quotes and [FRED](https://fred.stlouisfed.org/docs/api/fred/) for the risk-free rate. WebSocket pushes rescored expected values to every open client as prices move.
- [x] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references. - Two images are embedded above: `screener-sketch.png`, the original wireframe of the page title, tab bar, ticker-by-strategy grid and the two levels of expandable rows, and `screener-mockup.png`, a full mockup of that same screen with a ticker and an expiration expanded.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Rented EC2 server** - Done
- [x] **Leased domain name** - Done.
- [x] **Server accessible** from my domain: [https://axontradinghouse.click](https://axontradinghouse.click) 

## 🚀 HTML deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - A link to this GitHub repository is in the footer of every page, including the home page. 
- [x] **HTML pages** - Five pages, one per component: `index.html` (login), `screener.html` (the metric screener), `metrics.html` (the metric definitions), `watchlist.html` (saved tickers and screener setups), and `about.html`.
- [x] **Proper HTML element usage** - Every page uses `body` with `header`, `nav`, `main`, and `footer`. The screener and metric definitions are real `table` elements with `thead`, `tbody`, `caption`, and `th scope`. The controls use `form`, `fieldset`, `legend`, `label`, `select`, radio buttons, and checkboxes. Formulas use `details`/`summary`, coverage uses `meter`, and page sections use `section` and `aside`.
- [x] **Links** - The `nav` on every page links to all five pages. Logging in on `index.html` goes to the screener. The screener links to the Metrics page, and each saved setup on the Watchlist links to the screener.
- [x] **Text** - Each page explains itself. The screener explains columns, sorting, ranks, and what a dash means. The Metrics page defines coverage, kind, and grain. The About page explains why metrics are defined in the open and how a metric is built. Pages with sample data carry a "sample data, not investment advice" notice.
- [x] **3rd party API placeholder** - The screener's Data source box names [Finnhub](https://finnhub.io/docs/api) as the source for quotes and financial statement fields, marked as not yet connected. Each raw field on the Metrics page is labeled "Raw field from Finnhub".
- [x] **Images** - `logo.svg` is in the header of every page. `metric-flow.svg` on the About page diagrams raw fields feeding metrics feeding the screener.
- [x] **Login placeholder** - `index.html` has a username and password form with Log in and Create account buttons. Every other page shows "Signed in as: analyst" in the header.
- [x] **DB data placeholder** - The Watchlist page shows the saved tickers and saved screener setups stored in the database for the user. The Metrics page's coverage values are computed from stored data.
- [x] **WebSocket placeholder** - The screener's Live updates list shows timestamped price moves pushed from the server and how they change price-driven metrics such as price / earnings.

## 🚀 CSS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link) - Simon CSS is deployed, and the footer of every page shows my name and links to this GitHub repository.
- [x] **Visually appealing colors and layout. No overflowing elements.** - A dark trading-desk palette defined once as CSS custom properties: near-black background, slate panels, a teal accent, red for negative values, green for rising prices. Every page was checked at desktop and 375px phone widths, and none scrolls sideways. Wide tables scroll inside their own box.
- [x] **Use of a CSS framework** - Bootstrap 5.3 from jsDelivr with an SRI hash, in its dark color mode (`data-bs-theme="dark"`). It provides the nav pills, cards, form controls, toggle-button radios (`btn-check`), button groups, input group, tables, and the alert. Its components are recolored through Bootstrap's own CSS variables in `main.css`.
- [x] **All visual elements styled using CSS** - Header, nav, footer, login card, screener controls and results table, live updates, metrics table with kind tags, coverage meters and formula disclosures, watchlist tables and buttons, the about diagram, and the disclaimer. All styles live in `main.css`, with no inline styles.
- [x] **Responsive to window resizing using flexbox and/or grid display** - The page frame is a flex column with the footer at the bottom. The header, screener and watchlist layouts use grid, and they switch to one column under 900px and 1000px. The column picker uses `auto-fill` grid. The sort and filter controls wrap with flexbox. On a phone the screener shows fewer metric columns and the metrics table drops its grain column.
- [x] **Use of a imported font** - Inter for text and JetBrains Mono for figures, tickers and identifiers, both from Google Fonts. Numbers use tabular digits so decimals line up.
- [x] **Use of different types of selectors including element, class, ID, and pseudo selectors** - Element (`body`, `header`, `meter`), class (`.neg`, `.kind-metric`), ID (`#screener main`, `#filter`), attribute (`[aria-current='page']`, `details[open]`, `img[src$='.svg']`), pseudo-classes (`:hover`, `:focus-visible`, `:nth-child()`, `:first-child`, `:has()`), and pseudo-elements (`::before`, `::marker`, `::-webkit-meter-bar`). The newest live update is animated with `@keyframes`.

## 🚀 React part 1: Routing deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - Simon React P1 is deployed at [simon.axontradinghouse.click](https://simon.axontradinghouse.click). The footer of every view shows my name and links to this GitHub repository.
- [x] **Bundled using Vite** - The app is a Vite project: `index.html` at the root loads `index.jsx`, which mounts the React app. `npm run dev` runs Vite's hot-reloading dev server, and `deployReact.sh` runs `npm run build` and deploys the `dist/` bundle to [startup.axontradinghouse.click](https://startup.axontradinghouse.click). Bootstrap now comes from npm instead of a CDN.
- [x] **Components** - Every HTML page is now a React component in its own folder under `src/`, with its own CSS file: `Login`, `Screener`, `Metrics`, `Watchlist`, and `About`, plus a `NotFound` view. The bigger views are split into smaller components: the screener is `ScreenerControls`, `DataSource`, `ScreenerTable` (with a `Cell` that shows a dash and its reason for missing values), and `LiveUpdates`. The metrics page uses `MetricsTable`, `MetricRow`, and `Formula`, and the watchlist uses `SavedTickers` and `SavedSetups`. The repeated rows are rendered from sample data arrays, and the screener's column picker and sort menu are built from the same metric list as the Metrics page. All of the HTML content and CSS styling from the previous deliverable carried over, with no reactivity yet.
- [x] **Router** - React Router's `BrowserRouter` and `Routes` map `/`, `/screener`, `/metrics`, `/watchlist`, and `/about` to their components, and any other path shows a not-found view. The nav uses `NavLink`, which highlights the current view. Links inside the pages (to the Metrics page, the screener, and from each saved setup) are `NavLink`s too, and the login buttons route to the screener. A second `Routes` block in the header shows "Signed in as" on every view except login.

## 🚀 React part 2: Reactivity deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - Simon React P2 is deployed at [simon.axontradinghouse.click](https://simon.axontradinghouse.click). The footer of every view shows my name and links to this GitHub repository.
- [x] **All functionality implemented or mocked out** - Everything works in the browser. The parts that need the service, the database, Finnhub, or the WebSocket are mocked, and each mock sits where the real piece will plug in:
  - **Service and 3rd party API:** `src/service.js` has async `getMetrics`, `getScreener`, `getWatchlist`, and `saveWatchlist` functions, each labeled with the endpoint it becomes. They return the sample metric definitions and company data (2025-06-30 prices and quarterly financials) where Finnhub data will come from the service.
  - **Login:** Log in and Create account are separate. Accounts are a list of names in localStorage. Logging in to a name with no account, or creating one that exists, shows an error. Passwords are never stored. **Continue as guest** signs in as Guest with no name, password, or account, and no account can take that name. The header shows who is signed in with a Log out button, and the home page shows a signed-in view. Signed-out visitors don't see the Screener and Watchlist links and are sent to the login page if they go there directly. The Metrics page stays public.
  - **Screener:** the column checkboxes, ticker filter, sort menu and direction, and Values / Ranks toggle all work as you use them. Clicking a column header sorts on it, and clicking again flips the direction. Companies with a missing value sort last and are never ranked, and ties share a rank. Ranks are counted across every company, so filtering doesn't change them. Each user's setup is remembered, so the screener opens the way they left it.
  - **Database:** each user's watchlist and saved setups are stored in localStorage behind `getWatchlist` and `saveWatchlist`. Users can add tickers (checked for format and duplicates), remove them, save the current screener setup under a name, and open or delete saved setups from the Watchlist page. The screener runs on the user's watchlist, and a ticker without sample data shows a row of dashes that explain why.
  - **WebSocket:** `src/screener/priceFeed.js` uses `setInterval` to move one company's price every 2.5 seconds. The move recomputes P/E, market cap, and dividend yield from their formulas, the table re-sorts and re-ranks, the changed cells flash green or red, and the move is listed in Live updates. The feed can be paused and resumed. The prices are simulated, and the page says so.
  - **Metrics:** the filter box and Kind buttons narrow the table as you type, and signed-in users can add any metric to their screener's columns from its row.
- [x] **Hooks** - `useState` holds the signed-in user (`App`), the login form fields and errors, the screener's data, setup, filter, live updates, and paused state, the metrics filters, and the watchlist. `useEffect` loads data from the mocked service when each view opens, saves the screener setup whenever it changes, and starts the simulated price feed once the rows load, stopping it when the feed is paused or the screener closes. `useRef` lets the feed read the latest rows without restarting. `useNavigate` moves to the screener after logging in, adding a metric, or opening a saved setup.

## 🚀 Service deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - Simon Service is deployed at [simon.axontradinghouse.click](https://simon.axontradinghouse.click). The footer of every view, including the home page, links to this GitHub repository. The work is split into small commits, one step at a time.
- [x] **Node.js/Express HTTP service** - The backend is an Express app in `service/index.js` with its own `service/package.json`, running on port 4000 under PM2. It parses JSON bodies and cookies with middleware, keeps its endpoints on a router under `/api`, and answers unknown API paths with a 404. Users and watchlists are kept in memory until the database deliverable, so a restart clears them. In development, `vite.config.js` proxies `/api` to the service.
- [x] **Static middleware for frontend** - `express.static('public')` serves the bundled React app, which `deployService.sh` builds and copies to `public`. Any other non-API path returns `index.html`, so React Router can handle it and direct links like `/screener` work.
- [x] **Calls to third party endpoints** - The About page calls [quote.cs260.click](https://quote.cs260.click) with `fetch` from the browser in a `useEffect` and shows the quote and author. If the call fails, a short message takes its place. Finnhub needs an API key, which can't go in frontend code, so it isn't connected yet. The Data source box on the screener still says so.
- [x] **Backend service endpoints** - `GET /api/metrics` (public), `GET /api/screener`, `GET /api/watchlist`, and `PUT /api/watchlist`, plus the auth endpoints below. The sample metrics, company rows, and starting watchlist moved from the frontend to the service. `PUT /api/watchlist` checks every ticker and setup, rejects anything invalid with a 400, and stores only the expected fields. Each user gets their own copy of the watchlist.
- [x] **Frontend calls service endpoints** - `src/service.js` makes every call with `fetch`, and the mocks are gone. Login, the Metrics page, the screener, saved setups, and the watchlist all use it. Failed calls show an error message, and a failed watchlist save puts the list back the way it was. Any 401 returns the user to the login page. The current screener setup (not the named ones) is still kept in localStorage until the database deliverable.
- [x] **Supports registration, login, logout, and restricted endpoint** - `POST /api/auth/register`, `POST /api/auth/login`, and `DELETE /api/auth/logout`. Accounts are identified by email. Login sets a UUID token in a cookie that is `HttpOnly`, `Secure`, and `SameSite=Strict`, and logout ends the session on the server too. A `verifyAuth` middleware restricts `/api/screener`, `/api/watchlist`, and `/api/auth/me`, so a request without a valid token gets a 401 and no data. `GET /api/auth/me` lets the frontend check the session on load. **Continue as guest** calls `POST /api/auth/guest`, which starts a temporary session with no password and its own watchlist. It lasts up to 24 hours and is deleted on logout.
- [x] **Uses BCrypt to hash passwords** - `bcryptjs` hashes each password when the account is created, and `bcrypt.compare` checks it at login. The plain password is never stored or sent back, and neither is the hash.

## 🚀 DB deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - Simon DB is deployed at [simon.axontradinghouse.click](https://simon.axontradinghouse.click) with my own `dbConfig.json` credentials. The footer of every view, including the home page, links to this GitHub repository. The work is split into small commits, one step at a time, and `notes.md` has what I learned.
- [x] **Stores data in MongoDB** - The service connects to MongoDB Atlas in `service/database.js`. It pings the database at startup and stops if the connection fails. Each user's application data is kept in a `watchlist` collection, one document per user: their saved tickers, their named screener setups, and the screener's current setup. `GET /api/watchlist`, `PUT /api/watchlist`, and `GET /api/screener` read and write that collection, and the new `GET /api/screener/setup` and `PUT /api/screener/setup` store the current setup, which used to live in the browser's localStorage. So the screener opens the way the user left it on any device. Nothing is kept in the service's memory anymore, so a restart loses nothing. I tested this by restarting the service in production and confirming the session and the edited watchlist were still there. Guests get their own watchlist document too, and a TTL index makes MongoDB delete it, along with the guest, when the guest session expires.
- [x] **Stores credentials in MongoDB** - Accounts are stored in a `user` collection: the email, the bcrypt hash of the password, and the current login token. The password itself is never stored. Registering inserts the user, logging in reads the hash back to check the password and stores a new token, and logging out removes the token. `verifyAuth` looks the token up in MongoDB on every restricted request, so `/api/screener`, `/api/screener/setup`, `/api/watchlist`, and `/api/auth/me` return a 401 without a valid session. A unique index on the email means two accounts can never share one, even if two registrations arrive at the same moment. The token must be a string before it is used in a query, so a crafted cookie can't turn into a MongoDB query that matches any session.

## 🚀 WebSocket deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits) - Simon WebSocket is deployed at [simon.axontradinghouse.click](https://simon.axontradinghouse.click). The footer of every view, including the home page, links to this GitHub repository. The work is split into small commits, each pushed as I went, and `notes.md` has what I learned.
- [x] **Backend listens for WebSocket connection** - `service/liveUpdates.js` attaches a `ws` `WebSocketServer` to the Express HTTP server and handles upgrade requests on `/ws`. Like the screener's HTTP endpoints, it only accepts signed-in users: it reads the auth cookie from the handshake and looks the session up in MongoDB, answering `401` without a valid session and `403` if the request comes from another site. A ping/pong heartbeat every 10 seconds drops dead connections. Logging out closes that session's sockets, and once a minute the service closes any socket whose session has ended some other way, such as an expired guest.
- [x] **Frontend makes WebSocket connection** - `src/screener/liveSocket.js` opens the connection when the screener loads, using `wss` on the HTTPS site and `ws` in development, to `/ws` on the same host. In development `vite.config.js` proxies `/ws` to the service. If the connection drops, it reconnects after 1, 2, 4… seconds, up to 30. Before each retry it checks the session, so a user whose session has ended is signed out instead of retrying forever. Leaving the screener closes the connection.
- [x] **Data sent over WebSocket connection** - The service pushes JSON messages to every connected client:
  - a `snapshot` when a client connects, with every company's current price, the price-driven metrics (P/E, market cap, dividend yield) recomputed at that price, and whether the market is open, so a new client starts in step with everyone else
  - a `quote` for each price move: the ticker, new price, recomputed metrics, where the price came from, and when
  - a `status` when the market opens or closes

  The prices come from `service/quotes.js`. While the US market is open, the service fetches real quotes from Finnhub, one company every 2.5 seconds in turn, and pushes each price that changed. While the market is closed, it moves prices by simulated amounts, and each of those moves is labeled `simulated`. The Finnhub key is in `service/finnhubConfig.json`, which is gitignored like `dbConfig.json`, and is never sent to the browser. Finnhub is only polled while at least one screener is open.
- [x] **WebSocket data displayed** - On the Screener, each pushed move updates that company's row in place: the table re-sorts and re-ranks, and the changed cells flash green or red. The **Live updates** panel lists the latest moves, such as "AAPL price $350.85 → $350.97: Price / earnings 53.2× → 53.3×", each tagged **Finnhub** or **simulated**. A status line shows the connection and market state, for example "Connected · Market open: real quotes from Finnhub" or "Connection lost, reconnecting…". **Pause** holds the table still, and **Resume** applies the newest prices at once. Every open screener gets the same moves at the same time, so everyone sees the same ranking.
- [x] **Application is fully functional** - The `setInterval` price simulation in the browser is gone, along with the remaining "placeholder" labels. Accounts, sessions, watchlists, and saved setups are stored in MongoDB, and prices are real Finnhub quotes while the market is open. Two limits are labeled on the page:
  - Prices outside market hours are simulated, so the screener keeps updating.
  - Company financials are sample data as of 2025-06-30. Loading them from Finnhub is a separate piece of work that this deliverable doesn't cover. A company that has split since then (Netflix) shows a dash for its price-driven metrics instead of a wrong value.

# CS 260 Notes

This file represents what I have learned about web programming.

- [My startup](https://startup.axontradinghouse.click)
- [My simon](https://simon.axontradinghouse.click)


## Helpful links

- [Course instruction](https://github.com/webprogramming260)
- [Canvas](https://byu.instructure.com)
- [MDN](https://developer.mozilla.org)

## AWS

Region lock-in — the AMI dependency means everything must happen in us-east-1.
Protect your key — lose the .pem and your only recovery is terminating and rebuilding the server; never expose it publicly.
Stop ≠ Terminate — stopping pauses billing and preserves the instance; terminating destroys it.
Security groups define what ports and source IPs are allowed; "from anywhere" is fine for a class project, but the principle is that you can restrict access tightly in production.
IP stability matters for anything you want others to reliably reach — hence elastic IPs.
Servers are disposable and re-sizable — with an elastic IP you can change instance size or rebuild freely without losing your address, and future changes to the server are meant to happen through automated CI, not manual edits.

## HTML

"<>" indicates a tag. "</p>" the forward slash indicates that it's a closing tag. 
HTML relies on CSS for styling. HTML is all about structure. 
Elements can have attributes. 
Attributes: id - allows distinction between elements. class - attribute element as being classified into a named group of elements. 
Hyperlinks are at the core of HTML - allowing to move between pages.
HTML also able to take in user data. Form element is especially key.
Forms rely on actions and methods to function.  
Use POST for sensitive input. 
Relative references are preferable to reduce adjustments needed. 
Automatically playing audio is strongly discouraged. 
Document Object Model (DOM) turns HTML into a tree structure the machine can parse. The DOM is what JavaScript and CSS interact with to do their work. 
Inspect or view source after right-clicking to see the code backbone of any website. 

### From building the startup HTML

Every page shares the same frame: header, nav, main, footer. Copying that frame into each page is the cost of having no templating yet — React components fix this later.
With no JavaScript, a form's action attribute is the navigation: the login form's action="screener.html" is what "logs in".
A GET form puts every named input in the URL, so sensitive fields like passwords belong in a POST form, which sends them in the request body. An input without a name attribute is not submitted at all.
Give multiple submit buttons in one form distinct name and value attributes (name="action" value="login" / "register") so the server can tell which was clicked.
A static file server only answers GET, so a POST form has nowhere to land until there is a backend endpoint to receive it.
A button can submit a form it isn't inside by using form="form-id".
Tables: thead/tbody, th scope="col" for column headers, th scope="row" for the ticker in each row, and caption to describe the table.
details/summary gives a collapsible section with no JavaScript — used for each metric's formula.
meter shows a value within a known range (coverage from 0 to 1); progress is for a task completing.
abbr title="..." gives a hover tooltip — used to explain why a value is missing.
fieldset + legend group related form controls; label for="id" ties a label to its input.
img needs alt text. SVG files work as images and stay sharp at any size.
deployFiles.sh copies everything in the folder (scp -r *) to the server, so keys and anything private must live outside the project folder. Dotfiles are skipped by *.

## CSS

Defines rulesets and rules. 
Rules uses selector to choose which elements to apply the rule to. 
Declaration represents the property to style with given property value.
CSS defines everything with boxes. 
Selectors can cascade declaration down children in a body/section.
CSS has an Animation property. 
Bootstrap is the legacy package for CSS programming.
Tailwind is now very popular now.

Load order matters only for ties. main.css loads after Bootstrap so it wins when two selectors are equally specific, but a more specific selector wins no matter the order. Bootstrap's `.nav-pills .nav-link.active` (three classes) beat my `header .nav-link[aria-current]` (two classes and an element) until I added `.nav-pills` to mine.
Specificity counts IDs, then classes/attributes/pseudo-classes, then elements. `#screener main` beats `main`, which is how each page's rules stay scoped to that page.
Bootstrap 5.3 components are driven by CSS custom properties (`--bs-btn-bg`, `--bs-table-bg`, `--bs-card-bg`, `--bs-alert-bg`). Setting those is cleaner than overriding its selectors.
`data-bs-theme="dark"` on `<html>` switches Bootstrap to its dark color mode.
Custom properties on `:root` (`--bg`, `--accent`, `--neg`) give one place to change the whole palette.
The SRI `integrity` hash on a CDN link makes the browser refuse the file if its contents ever change. Compute it with `openssl dgst -sha384 -binary file | openssl base64 -A`.
Google Fonts: a `preconnect` to fonts.googleapis.com and fonts.gstatic.com, then the css2 stylesheet link. `font-variant-numeric: tabular-nums` makes every digit the same width so numbers line up in a column.
Sticky footer: body as a flex column with `min-height: 100vh`, and `main` with `flex: 1`.
Grid can place items without moving the HTML: `grid-column` and `grid-row` put the live updates box in the right column even though it comes after the table in the file. `repeat(auto-fill, minmax(15rem, 1fr))` fits as many columns as the width allows.
`width: min(100% - 2rem, 1200px)` with `margin-inline: auto` gives a centered column with a 1rem gutter on small screens.
Radios and checkboxes can look like buttons with no JavaScript: Bootstrap's `btn-check` hides the input and styles its `label` as a button. They are still real inputs, so the form submits the same way.
Bootstrap's navbar collapse (hamburger) needs Bootstrap's JavaScript, so without JS the nav just wraps with flexbox.
`.table-responsive` makes a wide table scroll sideways inside its own box instead of making the whole page scroll. `position: sticky; left: 0` pins the first column while it scrolls.
Media queries plus `:nth-child()` can hide less important table columns on a phone: `tr > :nth-child(3) { display: none }` hides the third cell of every row, header included.
Pseudo-elements add content with no HTML: `::before` draws the live dot and the formula arrow, `::marker` colors list numbers, and `::-webkit-meter-bar` / `::-moz-meter-bar` style a `<meter>`.
Attribute selectors react to state: `details[open] summary::before` rotates the arrow when a formula is open. They can also match more than intended: `img[src$='.svg']` matched the logo too, until I scoped it to `main`.
`:has()` selects a parent by its children: `td:has(meter)`.
`@keyframes` plus `animation` runs with no JavaScript, and `@media (prefers-reduced-motion: reduce)` turns it off for people who ask for less motion.
Buttons inherit font from their cell if the cell sets one, so a monospace table cell made the Remove buttons monospace.
Checking "no overflow": `document.documentElement.scrollWidth` should equal `innerWidth`. Headless Chrome will not make a window narrower than 500px, so test phone width inside a 375px-wide iframe.

## JavaScript

3 ways to insert JavaScript into HTML: 
1. Script block
2. External code (src attribute)
3. Inline event attribute

Node.js allows JavaScript to be run on servers, outside browsers. 

Anonymous functions are useful for passing a function into another function as a parmeter.
Arrow functions allow for implicit returns, abbreviating return commands. 
"This" functions are the most important divergence in how arrow and normal functions operate. 
JavaScript arrays include dynamic sizing
Destructuring = pulling items out of an object
Hooks are special functions that allow functional components to access the React state

JSON = JavaScript Object Notation
Dates expressed through strings with standardized notation.
## React

React is component-based, so you can construct web programs more like building blocks instead of unitary scripts. 

JSX provies the ability to represent HTML manipulated by JavaScript.
Components generate the user interface.
Components can be linked in a tree structure.
React uses a Virtual DOM compares the new JSX output and old output and figures out the most efficient way to update the web program. 

Router defines the routes a user can take through the application. 

props, state, and render are key aspects of React that allow it to change programs in response to user input.

    ## Startup React P1: Routing

What I learned converting the HTML/CSS startup to React with Vite:

Vite wants `index.html` at the project root with a `<div id="root">` and a `<script type="module" src="/index.jsx">`. `index.jsx` mounts `<App />` into `#root`.

Files in `public/` are served as-is at `/` (`/logo.svg`). Small images that are `import`ed get inlined as data URIs instead, which can break selectors like `img[src$='.svg']`.

Vite's dev server serves `about.html` for `/about` if that file still exists, so the old HTML page shadows the React route. Delete each old page once it's ported.

JSX differences from HTML: `class` → `className`, `for` → `htmlFor`, every tag must close (`<input />`, `<br />`), comments are `{/* */}`, and uncontrolled inputs use `defaultChecked` / `defaultValue`.

JSX drops whitespace at a line break between text and a tag, so `on it.` followed by `<b>Kind</b>` on the next line renders as `on it.Kind`. Use `{' '}`.

React renders inside `#root`, not `body`, so layout rules on `body` (my flex page frame) have to move to a wrapper element.

With one `body` for every view, page-scoped CSS like `#screener main` stops working. I put the id on each view's `<main>` and changed the selectors to `main#screener`.

`NavLink` adds the `active` class and `aria-current="page"` to the link for the current route, so the existing nav pill styles kept working.

A `<Routes>` block can go anywhere, not just around the page body. I used one in the header to hide "Signed in as" on the login route.

Rendering repeated rows from an array with `.map()` needs a unique `key` on each element.

Deploying: `deployReact.sh` runs `npm run build` and copies only `dist/` to the server.

## Simon React P2: Reactivity

What I learned from studying the reactive Simon (`simon-react`):

`useState` returns `[value, setValue]`. Calling the setter re-renders the component; assigning to a plain variable does not.

Setters are asynchronous, so code that depends on the new value goes in a `useEffect` that lists that value as a dependency. Simon plays the sequence in an effect on `[sequence]` instead of right after `setSequence`.

`useEffect(fn, [])` runs once after the first render. About uses this to set its image and quote, standing in for the fetch calls that come with the service.

Returning a function from `useEffect` gives cleanup on unmount. Players adds a handler to `GameNotifier` and removes it in the cleanup so handlers don't pile up on each visit to Play.

State that several views need (`userName`, `authState`) lives in `App` and is passed down as props, with a callback (`onAuthChange`) so children can change it. That is "lifting state up".

Conditional rendering with `{cond && <Component />}`: Login shows Authenticated or Unauthenticated based on `authState`, and the nav only shows Play and Scores when logged in.

`localStorage` holds the mock data for now: `userName` marks the user as logged in on the next visit, and `scores` is a JSON array that Play writes and Scores reads.

The WebSocket is mocked with `setInterval` in `gameNotifier.js`, which broadcasts a fake score every 5 seconds.

A child's methods can be called through a ref: SimonGame calls `btn.ref.current.press()` on each SimonButton.

## Startup React P2: Reactivity

What I learned making the startup reactive:

Hard-coded data behind async functions (`getMetrics()`, `getScreener()`) makes the service swap easy later: the views already load in `useEffect` and `.then(setState)`, so only the function bodies change when they become `fetch` calls.

An uncontrolled `<select defaultValue>` only applies its default on the first render. If the options arrive later from an effect, the default is lost. Controlled inputs (`value` + `onChange`) don't have this problem.

Data that arrives in an effect is empty on the first render. Code like `columns.map((id) => metrics.find(...).name)` crashes then, so derive from the loaded array (`metrics.filter(...)`) or guard until it has loaded.

Store numbers, format at render. Strings like `'55.8%'` can't be sorted or ranked, so the sample data holds `0.558` and a `formatValue(value, unit)` helper turns it into text.

Keeping related settings in one state object (the screener setup: columns, sort, order, view) makes it easy to save, restore, and save under a name. Update it with a copy: `onChange({ ...setup, sort: id })`.

`useState(() => readSetup(userName))` takes a function so localStorage is only read on the first render, not every render.

A `useEffect` on `[userName, setup]` saves the setup to localStorage every time it changes, so the screener reopens the way it was left.

`setInterval` in a `useEffect` must return `() => clearInterval(timer)`, or a new feed starts every time the screener opens. Adding `paused` to the dependency list stops and restarts it.

The interval callback only sees the state from the render that started it. A `useRef` that is updated every render (`rowsRef.current = rows`) lets it read the latest rows without restarting the feed. Setters that take a function (`setRows((current) => ...)`) also always see the latest value.

To replay a CSS animation on an element that already exists, change its `key` so React mounts a fresh one.

`useNavigate` also works for moving between views after an action, not just after a login form: adding a metric to the screener, or opening a saved setup.

A form's `onSubmit` with `event.preventDefault()` makes Enter work in a text box without reloading the page.

Things that will be real later and are mocked now: accounts and the watchlist live in localStorage under per-user keys, Finnhub data is the 2025-06-30 sample, and the WebSocket is a `setInterval` price feed.


## Startup Service

Use 'Promise' to to unblock main thread and execute blocking tasks later.
'then', 'catch', and 'finally' deal with the synchronous results.
'async'/'await' syntax allows you to avoid chaining commands. 

JavaScript strings are immutable.
Variables declared using either 'let' or 'const' keywords. 
JavaScript is dynamically typed.
'rest' helps handle functions with unknown number of functions - a single parameter hoding all the others.
'spread' separates iterable into parameters. 

RPC exposes endpoints as function calls, usually all sent with POST, where the function name (like updateOrder) carries the action, which is simple but couples the API to the server's internal implementation. 
REST treats everything as a resource identified by a URL path and acts on it with standard HTTP verbs (GET, POST, PUT, DELETE), which lets HTTP infrastructure like caching work well. 
GraphQL uses a single query endpoint where the client specifies exactly what data it wants and how to join and filter it, cutting down on round trips and over-fetching but giving clients more power to make expensive requests and making authorization harder.

MODULES: 
JavaScript modules let you split code into files and share it, and there are two formats: Node’s older CommonJS modules, which use require() and module.exports, and the now-standard ES modules, which use import and export and are turned on in Node with "type": "module" in package.json. You can override that setting for a single file with the .cjs or .mjs extension. In the browser, ES modules load through <script type="module"> and can only be called from other modules unless you expose them globally, for example by attaching them to window or to an event listener, though web framework bundlers usually handle that wiring for you.

EXPRESS: 
Routing requests for server endpoints
Manipulating HTTP requests with JSON body content
Generating HTTP responses
Using middleware to add functionality

Troubleshooting 502:
A 502 means Caddy can't reach your service, usually because it's missing files, crashing, or not starting, so first make sure the app runs in development and that Simon deploys. Then SSH into the production server, cd into the service directory, and use ls to check that all the files are there, that the main file is named index.js, that the structure is right (node_modules, public folder, package.json), and that index.js uses the right port (3000 for Simon, 4000 for Startup), then run pm2 restart <service>. If that doesn't fix it, run node index.js directly to see any error messages (like a missing module or bad file path), and if it runs fine, use pm2 describe <service> to check PM2's status, script path, and port. Fix the real problem in your development project and redeploy, since a fix made only on the server is temporary.

SOP and CORS
Same Origin Policy (SOP): Browsers only let JavaScript make requests to the same domain the user is viewing. This stops look-alike sites (like byu.iinstructure.com) from pulling content or login endpoints from the real site (byu.instructure.com).
CORS: Cross Origin Resource Sharing relaxes SOP when a server sends an Access-Control-Allow-Origin header listing which origins may use its responses (* means any origin). The browser blocks the response if the origin doesn’t match or the header is missing. It’s only browser-side protection, though, since a hacker can proxy requests through their own server, so services still need their own safeguards.
Third-party services: Before you use an outside API in your app, test that it returns * or your own domain in that header. If it doesn’t, the browser will block the request, as with i.picsum.photos, while icanhazdadjoke.com returns * and works.

AUTHENTICATION TOKEN
An authentication token lets the application remember that a user has already logged in, so they don't have to re-enter their email and password on every request. After the user authenticates, the token is stored on their device (often in a cookie) and sent back to the web service with each request. The service then uses it to identify the user, associate their data with them, and check what they're authorized to do.

## Simon Service

All endpoints go on an Express router mounted at `/api`, so they can't collide with the frontend's paths. Everything else falls through to `express.static('public')`, and any unknown path gets `index.html` so React Router can handle it.

Middleware order matters. `express.json()` and `cookieParser()` have to run before the routes that read `req.body` and `req.cookies`, and the "unknown path" handler goes last.

Passing `verifyAuth` as the first handler on a route protects it: it calls `next()` if the cookie's token matches a user, and otherwise answers 401 before the endpoint runs.

Passwords are stored as bcrypt hashes and checked with `bcrypt.compare`. The login token is a UUID in a cookie set with `secure`, `httpOnly`, and `sameSite: 'strict'`. Logging out deletes the token on the server as well as clearing the cookie.

Users and scores are kept in memory for now, so restarting the service loses them until the database deliverable.

In development two servers run: Vite on 5173 and Node on 3000. `vite.config.js` proxies `/api` to Node so the browser only talks to Vite. In production Node serves both the API and the bundled frontend from one port.

`deployService.sh` is different from `deployReact.sh`. It builds the frontend into `public`, copies the service's `.js` and `.json` files, runs `npm install` on the server, and does `pm2 restart`. Simon listens on port 3000 and Startup on 4000.

Caddy has to `reverse_proxy` the subdomain to the Node port. If its block is still `file_server`, the frontend loads from `public` but `/api` calls never reach Node.

## Building my startup's service

`deployService.sh` only copies `service/*.js` and `service/*.json`, and it deletes `services/startup` on the server first. Backend code in a subfolder, or a `.env`, never makes it to production. So the backend files all sit directly in `service/`, and backend packages go in `service/package.json`, not the root one.

The cookie's `secure` flag needs care. PM2 on my server has no `NODE_ENV` set, so checking for `production` would silently turn `secure` off in production. `secure: process.env.NODE_ENV !== 'development'` is secure by default, and `npm run dev` in `service/` sets `development` for local runs.

The latest `uuid` is ESM-only, and my service uses `require`, so I stayed on v11 like Simon.

Check `typeof` on everything in a request body. A password sent as a number makes `bcrypt` throw, which becomes a 500 instead of a 400. Rebuilding the watchlist from just the expected fields also means extra fields never get stored.

`structuredClone` the sample watchlist for each new user. Otherwise every user shares the same arrays and one user's edit shows up for everyone.

Lowercase emails before storing or comparing them, or `A@x.com` and `a@x.com` become two accounts. Use the same "Wrong email or password" message for both failures, so the login form doesn't reveal which emails have accounts.

Users are in memory, so restarting the service ends every session while the browser still has its cookie and its saved name. The frontend has to handle that: `service.js` treats any 401 as signed out, and `App` checks `/api/auth/me` on load.

`fetch` only rejects when the network fails. A 401 or 500 still resolves, so check `response.ok` or `response.status`. When my service is down, the proxy in front of it answers with a 502 rather than a network failure, and that response isn't JSON, so reading it needs a fallback.

An `HttpOnly` cookie can't be read by JavaScript, which is the point. `document.cookie` doesn't show it, and the browser sends it by itself on same-origin `fetch` calls.

Calling a third party from the browser needs an API that allows CORS and doesn't need a key, because anything in the frontend bundle is public. `quote.cs260.click` works. Finnhub allows CORS but needs a key, so it has to go through the backend later, with the key kept outside the deploy folder.

## Storage Services

Development strategies try to protect the integrity of the program while being able to update. Separate development and production. 

## Simon DB

Simon now has a third layer: MongoDB Atlas behind the Express service. `database.js` wraps the collections (`user`, `score`) so `index.js` calls `getUser`, `addUser`, `addScore`, `getHighScores` instead of touching in-memory arrays. Users and scores now survive a `pm2 restart`.

`dbConfig.json` holds just the cluster host (e.g. `cluster0.xxxx.mongodb.net`), not the full connection string Atlas shows. The code builds `mongodb+srv://<user>:<password>@<host>` itself, so pasting the whole string into `hostname` breaks the URL.

`dbConfig.json` sits next to `database.js` in `service/` and is in `.gitignore`. `deployService.sh` copies `service/*.json`, so it reaches production without being committed.

On startup the service runs `db.command({ ping: 1 })` and exits if it fails, so a bad config shows up immediately in the PM2 logs instead of on the first request. Atlas network access has to allow the server's IP (I allowed anywhere, per the course).

`getHighScores` pushes the work to Mongo: a `find` with a range query, `sort: { score: -1 }` and `limit: 10`, then `toArray()` because `find` returns a cursor.

## Adding the database to my startup

Add `dbConfig.json` to `.gitignore` before the file exists in the repo, and confirm with `git check-ignore -v service/dbConfig.json`. Once a file is tracked, `.gitignore` no longer protects it. I also added a check to `check-main.sh` that blocks a tracked `dbConfig.json` or a `mongodb+srv://` URL with a real password in it. Never log the connection URL, because it contains the password. Log only the hostname.

I kept credentials and app data in separate collections: `user` holds the email, bcrypt hash and session token, and `watchlist` holds the tickers, saved setups and the screener's current setup, keyed by the user's `_id`.

Indexes do work that the code used to do by hand:
- A unique index on `email` stops two accounts sharing an email even if two registrations race, which a "check, then insert" can't. It's a partial index (`partialFilterExpression: { passwordHash: { $exists: true } }`) because every guest has the email "Guest". A duplicate throws error code `11000`, which I turn into the same 409 as the normal check.
- A TTL index (`expireAfterSeconds: 0` on a `Date` field) makes Mongo delete expired guests by itself. The cleanup only runs about once a minute, so the code still checks `guestUntil` before trusting a guest's session. The field has to be a `Date`, not a number from `Date.now()`, or TTL ignores it.
- `createIndex` does nothing if the index already exists, so it's safe to call on every start.

cookie-parser turns a cookie value that starts with `j:` into a parsed JSON object. Passed straight into `findOne({ token })`, a cookie of `j:{"$ne":null}` becomes a Mongo query that matches any session. Check that the token is a string before using it in a query.

Express 5 passes a rejected promise from an `async` handler or middleware to the error handler, so `verifyAuth` could become `async` without extra try/catch.

Use a `projection` to return only the fields the frontend needs, so internal fields like `_id` and `userId` never leave the server.

Moving the screener setup from localStorage to the service made reads and writes asynchronous, and that broke two assumptions:
- The screener used to read the setup synchronously in `useState`. Now the setup starts as `null` and the controls render once it loads. Otherwise the default flashes, and the save effect writes the default over the user's real setup. A ref holds the last loaded or saved value so loading doesn't trigger a save.
- Clicking a saved setup's link used to save and navigate at the same moment. With a network save, the screener could load before the save landed. Now the click waits for the save, then calls `navigate`.

To test persistence, restart the process (`pm2 restart startup` on the server) and check that the old cookie still works and the data is still there. That's the difference between memory and a database.

## Deploying with the database

`deployService.sh` builds from my working folder, not from GitHub. Anything uncommitted goes live too, so commit first and make sure `git status` is clean before deploying.

It copies `service/*.js` and `service/*.json`, which is how the gitignored `dbConfig.json` reaches the server. It also deletes `services/startup` on the server first, so the config has to be in my local `service/` folder on every deploy. After deploying, `ls services/startup` on the server should show `database.js` and `dbConfig.json`.

The script runs `npm install` in the project root before building, which can rewrite `package-lock.json` (it added and removed `"peer": true` flags for me). Check `git status` after a deploy before assuming a lockfile change is mine.

Atlas only accepts connections from IPs allowed under Network Access. If the server's IP isn't allowed, the startup ping fails and the service exits, so PM2 shows it restarting over and over (the ↺ column keeps going up).

Over a plain `ssh` command, `pm2` and `node` aren't on the PATH because they're set up in the interactive shell. `ssh ... 'bash -ic "pm2 restart startup"'` works. The logs can be read without PM2: `~/.pm2/logs/startup-out.log` and `~/.pm2/logs/startup-error.log`.

After a deploy I check:
- The out log says "Connected to the database" and the error log is empty.
- The site loads, and an API call without a cookie gets a 401.
- Registering, saving a change, logging out, and logging back in all work.
- After `pm2 restart startup`, the old cookie still works and the change is still there.
- Test accounts are deleted from Atlas afterward.

The auth cookie's `secure` flag works in production because PM2 has no `NODE_ENV` set, so it defaults to secure, and the site is served over HTTPS by Caddy. Locally I set `NODE_ENV=development` so the cookie works over plain `http://localhost`.

Simon and the startup are separate PM2 processes (`simon` on 3000, `startup` on 4000) on the same server. Deploying one restarts only that one, but both use the same Atlas cluster, so they use different database names (`simon` and `startup`).

## Backend Tests

Jest is the premier software for web application and endpoint testing.

- Export `app` from `service.js` and call `listen` in `index.js`, so supertest can call the endpoints without opening a port. Use `toEqual` for objects and arrays, because `toBe` checks that it's the same instance.
- Have each test register its own random user so tests can run in any order. To test an authenticated endpoint, send the `set-cookie` header back with `.set('Cookie', cookie)`.

## Frontend Testing

- Playwright drives a real browser and can start the Vite dev server itself from `playwright.config.ts`. The backend still has to be running, or the login flow tests fail.
- The frontend is harder to test than the backend: different browsers, devices and viewports, async UI, and users who click fast, refresh, or use several tabs. BrowserStack runs the app on real devices.

## WebSocket

- A connection starts as HTTP with an `Upgrade` header. The server answers `101 Switching Protocols`, and after that either side can send at any time. A connection only has two ends, so for a group the server forwards each message to the other clients.
- Connections are stateful, and proxies drop idle ones, so the server pings each client and terminates any that didn't pong since the last round. Use `wss` when the page is `https`.

## Debugging WebSocket

- Opening the `ws` server's port in the browser shows "Upgrade Required", but the console on that page can still connect with `new WebSocket(...)`. In Chrome DevTools, Network → the request → Messages shows each frame.
- `node inspect main.js` works as a debugger without VS Code: `setBreakpoint('main.js', 13)`, `cont`, `exec ws.readyState`. A paused frame can't see outer variables like `wss` unless the callback actually uses them.

## WebSocket Chat

- Pass the Express server to `new WebSocketServer({ server })` so HTTP and WebSocket share one port. In development, Vite needs a `/ws` proxy with `ws: true`.
- `connected` on the chat client is a plain field, not React state. When I stopped the server, "disconnected" appeared, but the chat input stayed enabled because nothing re-rendered it.

## Simon WebSocket

- `peerProxy.js` attaches the WebSocket server to the Express server. Deploying needed no Caddy changes, because Caddy passes the upgrade through and `wss://simon.axontradinghouse.click/ws` worked right away.
- `removeHandler` in `gameNotifier.js` throws away the result of `filter`, and the `useEffect` that adds the handler has no dependency array, so every render adds another handler that is never removed.

## Adding WebSocket to my startup

- `new WebSocketServer({ noServer: true })` with the HTTP server's `upgrade` event lets me check the auth cookie before accepting: read `token` from the Cookie header, look it up the same way `verifyAuth` does, and answer `401`, or `403` for another site's Origin, on the raw socket. The browser never sees that status, only a closed socket, so the client calls `/api/auth/me` before each retry to find out whether the session ended.
- On logout, end the session in the database first, then close its sockets with code 4001. I had it the other way around, and another tab on the same session checked `/api/auth/me` in that gap, found the session still valid, and stayed signed in.

## Live prices from Finnhub

- The key lives in `service/finnhubConfig.json`, which is gitignored and copied to the server by `deployService.sh` like `dbConfig.json`, and it goes in the `X-Finnhub-Token` header, never the URL. The free tier allows 60 calls a minute, so one quote every 2.5 s in turn plus a market-status check each minute fits, and the feed only runs while someone is connected.
- Real quotes change in batches, so there can be 15–45 s with nothing to push, and after the close the server switches to simulated moves that are labeled as such. A real price with old sample per-share data breaks after a split: NFLX's 10-for-1 made its P/E 3.1, so its price-driven metrics show a dash instead.

## Testing WebSocket

- Guest sessions make good test users, because logging out deletes them and nothing is left in Atlas. Two tabs on the same origin share one cookie and so one session; a second user needs a Node client using `ws` with its own guest cookie.
- curl can test the handshake: send `Connection: Upgrade`, `Upgrade: websocket`, `Sec-WebSocket-Version: 13`, and any `Sec-WebSocket-Key`, then check for `101` or the refusal status. Against the HTTPS site add `--http1.1`: curl otherwise uses HTTP/2, which has no `Upgrade`, so Caddy serves the app's HTML with a 200 and every check looks like it passed.

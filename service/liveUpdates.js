// Pushes live price moves to every open screener over WebSocket. Only signed-in
// users can connect, the same as the screener's HTTP endpoints. Clients only
// listen; every message comes from the server.
const { WebSocketServer, WebSocket } = require('ws');
const quotes = require('./quotes');

const heartbeatMs = 10 * 1000;
const sessionCheckMs = 60 * 1000;

// Close code for a socket whose session has ended. The client doesn't reconnect.
const signedOut = 4001;

let socketServer = null;

// Attach to the HTTP server, taking over upgrade requests to /ws. `findByToken`
// is the same session lookup the HTTP endpoints use.
function attachLiveUpdates(httpServer, { findByToken, cookieName }) {
  // Clients never need to send anything, so anything bigger than a ping is refused.
  socketServer = new WebSocketServer({ noServer: true, maxPayload: 1024 });

  httpServer.on('upgrade', async (req, socket, head) => {
    // A client that disconnects mid-handshake must not crash the service.
    socket.on('error', () => {});
    try {
      if (new URL(req.url, 'http://localhost').pathname !== '/ws') return refuse(socket, 404, 'Not Found');
      // A page on another site must not open a socket with this user's cookie.
      if (!sameOrigin(req)) return refuse(socket, 403, 'Forbidden');
      const token = readCookie(req.headers.cookie, cookieName);
      const user = await findByToken(token);
      if (!user) return refuse(socket, 401, 'Unauthorized');
      socketServer.handleUpgrade(req, socket, head, (ws) => {
        ws.token = token;
        socketServer.emit('connection', ws, req);
      });
    } catch (err) {
      console.error(err);
      refuse(socket, 500, 'Internal Server Error');
    }
  });

  // The price feed only runs while someone is watching.
  let stopFeed = null;

  socketServer.on('connection', (ws) => {
    ws.isAlive = true;
    ws.on('pong', () => {
      ws.isAlive = true;
    });
    ws.on('error', () => {});
    ws.on('close', () => {
      if (socketServer.clients.size === 0 && stopFeed) {
        stopFeed();
        stopFeed = null;
      }
    });

    // Start the new client at the same prices everyone else has.
    ws.send(JSON.stringify(quotes.snapshot()));
    if (!stopFeed) stopFeed = quotes.startFeed(broadcast);
  });

  // Every price move, snapshot, and market status change goes to every client.
  function broadcast(event) {
    const message = JSON.stringify(event);
    socketServer.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) client.send(message);
    });
  }

  // Ping every client, and drop any that didn't answer the last ping.
  setInterval(() => {
    socketServer.clients.forEach((client) => {
      if (!client.isAlive) return client.terminate();
      client.isAlive = false;
      client.ping();
    });
  }, heartbeatMs);

  // A session can also end without a logout here: a guest session expires, or
  // logging in on another device replaces the token. Close those sockets too.
  setInterval(async () => {
    const tokens = new Set([...socketServer.clients].map((client) => client.token));
    for (const token of tokens) {
      try {
        if (!(await findByToken(token))) closeSession(token);
      } catch (err) {
        console.error(err);
      }
    }
  }, sessionCheckMs);
}

// Close every socket opened with this session's token, such as when it logs out.
function closeSession(token) {
  if (!socketServer || typeof token !== 'string') return;
  socketServer.clients.forEach((client) => {
    if (client.token === token) client.close(signedOut, 'Signed out');
  });
}

// Answer a refused upgrade with a plain HTTP status, then hang up.
function refuse(socket, status, text) {
  socket.end(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
}

// Browsers always send Origin on a WebSocket handshake. It must be this site.
function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

// The raw value of one cookie from a Cookie header, or undefined.
function readCookie(header, name) {
  for (const part of (header ?? '').split(';')) {
    const [key, ...value] = part.trim().split('=');
    if (key === name) {
      try {
        return decodeURIComponent(value.join('='));
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

module.exports = { attachLiveUpdates, closeSession };

import { getCurrentUser } from '../service';

// The service closes a socket with this code when its session has ended.
const signedOutCode = 4001;
const maxRetryMs = 30 * 1000;

// The screener's connection to the service's live price updates on /ws. Each
// message is parsed and handed to onMessage. onStatus hears 'connecting',
// 'connected', 'reconnecting', or 'signedOut'. If the connection drops, it
// reconnects after 1, 2, 4… seconds, up to 30, unless the session has ended.
export class LiveSocket {
  constructor({ onMessage, onStatus }) {
    this.onMessage = onMessage;
    this.onStatus = onStatus;
    this.status = null;
    this.retries = 0;
    this.retryTimer = null;
    this.closed = false;
    this.connect();
  }

  connect() {
    // The same host the page came from, over wss when the page is https.
    const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
    this.socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
    this.setStatus(this.retries === 0 ? 'connecting' : 'reconnecting');

    this.socket.onopen = () => {
      this.retries = 0;
      this.setStatus('connected');
    };

    this.socket.onmessage = (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        // The service only sends JSON, so this would mean something is wrong there.
        console.warn('Ignoring a live update that is not valid JSON:', event.data);
        return;
      }
      this.onMessage(message);
    };

    this.socket.onclose = (event) => {
      if (this.closed) return;
      if (event.code === signedOutCode) {
        this.setStatus('signedOut');
        // Checking the session gets a 401, which signs the app out (see setSignedOutHandler).
        getCurrentUser().catch(() => {});
        return;
      }
      this.setStatus('reconnecting');
      this.reconnectLater();
    };
  }

  // Only tell onStatus when the status changes, not on every retry.
  setStatus(status) {
    if (status === this.status) return;
    this.status = status;
    this.onStatus(status);
  }

  // A browser can't see why a handshake was refused, so before trying again check
  // the session: if it has ended, that 401 signs the app out and the screener
  // closes this socket. Any other failure (the service restarting, the network
  // dropping) just means try again later.
  reconnectLater() {
    const delay = Math.min(maxRetryMs, 1000 * 2 ** this.retries++);
    this.retryTimer = setTimeout(async () => {
      await getCurrentUser().catch(() => {});
      if (!this.closed) this.connect();
    }, delay);
  }

  // Stop for good, such as when the screener closes.
  close() {
    this.closed = true;
    clearTimeout(this.retryTimer);
    this.socket.close();
  }
}

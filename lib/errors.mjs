// The errors of this extension, with a `kind` the panel and the agents' tools act on: 'auth' (log in again),
// 'setup' (the client is missing or an API is off), 'network', 'failed'. Stellar's oauth errors have a kind too
// ('config', 'cancelled'): asError maps them onto these.

export class GoogleError extends Error {
  constructor(kind, message, status = 0) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

const KINDS = { auth: 'auth', config: 'setup', setup: 'setup', network: 'network' };

/** Any error as a GoogleError. */
export const asError = (error) => (error instanceof GoogleError
  ? error
  : new GoogleError(KINDS[error?.kind] || 'failed', error?.message || String(error), error?.status || 0));

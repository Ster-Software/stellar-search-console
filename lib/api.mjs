// One request to a Google API with an access token, and Google's errors as GoogleErrors. An API that is off in the
// user's Cloud project is a 'setup' error that says which one and where to turn it on.
import { GoogleError } from './errors.mjs';

const TIMEOUT = 60_000;

const API_NAMES = {
  'searchconsole.googleapis.com': 'Google Search Console API',
  'analyticsadmin.googleapis.com': 'Google Analytics Admin API',
  'analyticsdata.googleapis.com': 'Google Analytics Data API',
};

/** A GoogleError from an error answer of a Google API ({ error: { code, message, status, details } }). */
export function apiError(status, body) {
  const error = body?.error || {};
  const details = Array.isArray(error.details) ? error.details : [];
  const disabled = details.find((d) => d?.reason === 'SERVICE_DISABLED');
  if (disabled) {
    const service = disabled.metadata?.service || '';
    const name = API_NAMES[service] || service || 'deze API';
    const link = disabled.metadata?.activationUrl;
    return new GoogleError('setup', `Zet de ${name} aan in je Google Cloud-project${link ? `: ${link}` : '.'} Probeer het daarna over een paar minuten opnieuw.`, status);
  }
  if (status === 401) return new GoogleError('auth', 'Je login bij Google is verlopen. Log opnieuw in.', status);
  const message = typeof error.message === 'string' && error.message ? error.message : `Google antwoordde met ${status}.`;
  return new GoogleError('failed', message, status);
}

/** One request to a Google API; resolves with the parsed JSON. */
export async function call(url, { token, method = 'GET', body, fetchImpl = globalThis.fetch } = {}) {
  if (!token) throw new GoogleError('auth', 'Log in bij Google.');
  const headers = { Authorization: `Bearer ${token}`, Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetchImpl(url, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    throw new GoogleError('network', `Google is niet bereikbaar (${error.message}).`);
  }
  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!response.ok) throw apiError(response.status, data);
  return data;
}

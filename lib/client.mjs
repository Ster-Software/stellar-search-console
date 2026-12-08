// The user's own OAuth client (type "Desktop app" in their Google Cloud project) and what Stellar's oauth needs to log
// in with it: Google's addresses, the read-only scope for Search Console, and offline access (a refresh token).
import { GoogleError } from './errors.mjs';

export const SCOPES = [
  'openid',
  'email',
  'https://www.googleapis.com/auth/webmasters.readonly',
];
const CLIENT_ID = /^[\w-]+\.apps\.googleusercontent\.com$/;

/** The client as the user filled it in, checked and trimmed: { clientId, clientSecret }. */
export function checkClient(client) {
  const clientId = String(client?.clientId || '').trim();
  const clientSecret = String(client?.clientSecret || '').trim();
  if (!CLIENT_ID.test(clientId)) throw new GoogleError('setup', 'Dat is geen client-ID van Google: die eindigt op .apps.googleusercontent.com.');
  if (!clientSecret) throw new GoogleError('setup', 'Vul het clientgeheim in.');
  return { clientId, clientSecret };
}

/** The config for Stellar's oauth.session. */
export const oauthConfig = ({ clientId, clientSecret }) => ({
  authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  clientId,
  clientSecret,
  scopes: SCOPES,
  // Always ask, so Google gives a refresh token again after logging in anew.
  params: { access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true' },
});

/** The product's scopes the login lacks (the user may untick it on Google's consent screen). */
export function missingScopes(scope) {
  const granted = new Set(String(scope || '').split(/\s+/));
  return SCOPES.slice(2).filter((s) => !granted.has(s));
}

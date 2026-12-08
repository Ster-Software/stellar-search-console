import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiError, call } from '../lib/api.mjs';
import { searchAnalytics, sites } from '../lib/searchConsole.mjs';
import { checkClient, missingScopes, oauthConfig, SCOPES } from '../lib/client.mjs';
import { asError, GoogleError } from '../lib/errors.mjs';

/** A fetch that answers each URL from `routes` ({ 'part of url': [status, body] }) and keeps what it got. */
function fakeFetch(routes) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url, init, body: init.body ? JSON.parse(init.body) : undefined });
    const key = Object.keys(routes).find((k) => url.includes(k));
    const [status, body] = key ? routes[key] : [404, { error: { message: 'not found' } }];
    return { ok: status < 400, status, text: async () => JSON.stringify(body) };
  };
  return { fetchImpl, calls };
}

test('apiError: an API that is off says which and where; 401 is auth; else Google\'s message', () => {
  const off = apiError(403, { error: { code: 403, message: 'x', details: [{ reason: 'SERVICE_DISABLED', metadata: { service: 'analyticsdata.googleapis.com', activationUrl: 'https://console.developers.google.com/apis/api/analyticsdata.googleapis.com/overview?project=1' } }] } });
  assert.equal(off.kind, 'setup');
  assert.match(off.message, /Google Analytics Data API/);
  assert.match(off.message, /https:\/\/console\.developers\.google\.com\/apis\/api\/analyticsdata/);
  assert.equal(apiError(401, {}).kind, 'auth');
  const denied = apiError(403, { error: { message: 'User does not have sufficient permission' } });
  assert.equal(denied.kind, 'failed');
  assert.equal(denied.message, 'User does not have sufficient permission');
  assert.match(apiError(500, null).message, /500/);
});

test('call: bearer token, JSON body; no token is auth; a network error is network', async () => {
  const { fetchImpl, calls } = fakeFetch({ '/x': [200, { ok: 1 }] });
  assert.deepEqual(await call('https://a.test/x', { token: 'T', method: 'POST', body: { a: 1 }, fetchImpl }), { ok: 1 });
  assert.equal(calls[0].init.headers.Authorization, 'Bearer T');
  assert.equal(calls[0].init.headers['Content-Type'], 'application/json');
  await assert.rejects(call('https://a.test/x', { fetchImpl }), { kind: 'auth' });
  await assert.rejects(call('https://a.test/x', { token: 'T', fetchImpl: async () => { throw new Error('offline'); } }), { kind: 'network' });
});

test('sites: verified only, sorted by name; the site is encoded in the query path', async () => {
  const { fetchImpl, calls } = fakeFetch({
    '/sites/sc-domain%3Ax.nl/searchAnalytics/query': [200, { rows: [{ keys: ['a'], clicks: 1 }] }],
    '/webmasters/v3/sites': [200, { siteEntry: [
      { siteUrl: 'https://www.z.nl/', permissionLevel: 'siteOwner' },
      { siteUrl: 'sc-domain:a.nl', permissionLevel: 'siteFullUser' },
      { siteUrl: 'https://nope.nl/', permissionLevel: 'siteUnverifiedUser' },
    ] }],
  });
  assert.deepEqual((await sites('T', fetchImpl)).map((s) => s.siteUrl), ['sc-domain:a.nl', 'https://www.z.nl/']);
  assert.deepEqual(await searchAnalytics('T', 'sc-domain:x.nl', { startDate: '2026-01-01' }, fetchImpl), [{ keys: ['a'], clicks: 1 }]);
  assert.equal(calls[1].body.startDate, '2026-01-01');
});

test('client: a Google client ID and a secret; the config asks offline access with read-only scopes', () => {
  assert.deepEqual(checkClient({ clientId: ' 1-ab.apps.googleusercontent.com ', clientSecret: ' s ' }), { clientId: '1-ab.apps.googleusercontent.com', clientSecret: 's' });
  assert.throws(() => checkClient({ clientId: 'nope', clientSecret: 's' }), { kind: 'setup' });
  assert.throws(() => checkClient({ clientId: '1-ab.apps.googleusercontent.com' }), { kind: 'setup' });
  const config = oauthConfig({ clientId: 'c', clientSecret: 's' });
  assert.equal(config.params.access_type, 'offline');
  assert.ok(config.scopes.every((s) => !s.includes('googleapis') || s.endsWith('.readonly')));
  assert.deepEqual(missingScopes(SCOPES.join(' ')), []);
  assert.deepEqual(missingScopes('openid email'), ['https://www.googleapis.com/auth/webmasters.readonly']);
});

test('asError: Stellar\'s oauth kinds become the extension\'s', () => {
  assert.equal(asError(Object.assign(new Error('x'), { kind: 'config' })).kind, 'setup');
  assert.equal(asError(Object.assign(new Error('x'), { kind: 'auth' })).kind, 'auth');
  assert.equal(asError(Object.assign(new Error('x'), { kind: 'cancelled' })).kind, 'failed');
  const own = new GoogleError('network', 'y');
  assert.equal(asError(own), own);
});

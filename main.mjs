// The Search Console extension's main code: the user's own OAuth client and the login (lib/session.mjs, on Stellar's
// oauth), and what its panel asks: the account's sites and the overview of the chosen one. Read-only.
import { browser, commands, notify, panels } from 'stellar/extension';
import { missingScopes } from './lib/client.mjs';
import { asError } from './lib/errors.mjs';
import { sites } from './lib/searchConsole.mjs';
import { searchConsoleOverview } from './lib/overview.mjs';
import { forgetClient, readClient, saveClient, session, withToken } from './lib/session.mjs';

const PANEL = 'search-console';

/** What the panel needs to know first: whether there is a client, and who is logged in. */
async function state() {
  const client = await readClient();
  const account = client ? await session.info() : null;
  return {
    client: client ? { clientId: client.clientId } : null,
    account: account ? { email: account.email, missing: missingScopes(account.scope) } : null,
  };
}

const changed = async () => panels.emit(PANEL, 'state', await state());

/** A handler's answer for the panel: { data } or { error: { kind, message } }; a lost login updates the panel. */
const answer = (fn) => async (args) => {
  try {
    return { data: await fn(args || {}) };
  } catch (raw) {
    const error = asError(raw);
    if (error.kind === 'auth') changed().catch(() => {});
    return { error: { kind: error.kind, message: error.message } };
  }
};

/** Takes the refresh token back at Google; logging out goes on when that fails. */
async function revokeAtGoogle() {
  const token = await session.token().catch(() => null);
  if (!token) return;
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, {
    method: 'POST', signal: AbortSignal.timeout(10_000),
  }).catch(() => {});
}

const handlers = {
  state: answer(state),
  saveClient: answer(async ({ clientId, clientSecret }) => {
    await saveClient({ clientId, clientSecret });
    // Another client: the old login belongs to the old one.
    await session.logout();
    return state();
  }),
  forgetClient: answer(async () => {
    await revokeAtGoogle();
    await session.logout();
    await forgetClient();
    return state();
  }),
  login: answer(async ({ loginHint }) => {
    await session.login({ loginHint });
    const next = await state();
    if (next.account?.missing.length) {
      notify.error({ title: 'Geen toegang gegeven', body: 'Geef bij het inloggen toegang tot Search Console, anders blijft het paneel leeg.' });
    }
    return next;
  }),
  logout: answer(async () => {
    await revokeAtGoogle();
    await session.logout();
    return state();
  }),
  sites: answer(() => withToken(sites)),
  overview: answer(({ site, days }) => withToken((token) => searchConsoleOverview(token, site, days))),
  openUrl: answer(async ({ url }) => {
    if (!/^https?:\/\//i.test(url || '')) throw new Error('Geen geldig adres.');
    await browser.navigate(url, { newTab: true });
    return true;
  }),
};

export async function activate(context) {
  context.subscriptions.push(
    commands.register('search-console.open', () => panels.open(PANEL)),
    panels.handle(PANEL, handlers),
  );
}

export async function deactivate() {}

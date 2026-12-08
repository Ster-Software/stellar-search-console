// The Google login of this extension, shared by its panel (main.mjs) and its tools for agents (mcp.mjs): the client
// in its secrets, the tokens in Stellar's oauth.session (also in its secrets, refreshed by Stellar).
import { oauth, secrets } from 'stellar/extension';
import { checkClient, oauthConfig } from './client.mjs';
import { GoogleError, asError } from './errors.mjs';

const CLIENT = 'client';

export async function readClient() {
  const client = await secrets.get(CLIENT);
  return client?.clientId ? client : null;
}

export const saveClient = async (client) => {
  const checked = checkClient(client);
  await secrets.set(CLIENT, checked);
  return checked;
};

export const forgetClient = () => secrets.delete(CLIENT);

export const session = oauth.session('google', async () => {
  const client = await readClient();
  if (!client) throw new GoogleError('setup', 'Vul eerst je OAuth-client in, in het Search Console-paneel.');
  return oauthConfig(client);
});

/** `fn(token)` with a valid access token; every error as a GoogleError. */
export async function withToken(fn) {
  try {
    return await fn(await session.token());
  } catch (error) {
    throw asError(error);
  }
}

// The Search Console panel: first the user's own OAuth client and the login (Setup.jsx), then one site at a time
// (picked in the bar) with its overview over 7, 28 or 90 days. The chosen site and range are kept in the extension's
// storage.
import { useEffect, useState } from 'react';
import { useExtension, useExtensionStorage, useT } from 'stellar';
import { Empty, ScrollArea } from 'stellar/ui';
import { pickSaved, siteHome, siteLabel } from '../../shared/format.js';
import { Bar, RANGES } from '../../shared/Bar.jsx';
import { Problem } from '../../shared/Problem.jsx';
import { ClientSetup, Login } from '../../shared/Setup.jsx';
import { useAnswer, useCall } from '../../shared/useCall.js';
import { SearchConsole } from '../../shared/Views.jsx';

function Sites({ email, onState }) {
  const t = useT();
  const call = useCall();
  const sites = useAnswer('sites', {}, []);
  const [saved, setSaved] = useExtensionStorage('site', null);
  const [days, setDays] = useExtensionStorage('days', 28);
  const [round, setRound] = useState(0);

  if (sites.error && !sites.data) return <div className="p-3"><Problem error={sites.error} onRetry={sites.reload} /></div>;
  if (!sites.data) return null;
  if (!sites.data.length) return <Empty>{t('noSources')}</Empty>;
  const site = pickSaved(sites.data.map((s) => s.siteUrl), saved);
  const openUrl = (url) => call('openUrl', { url });
  const range = RANGES.includes(days) ? days : 28;
  const menu = [
    { heading: email || t('account') },
    { label: t('openSite'), icon: 'ExternalLink', onClick: () => openUrl(siteHome(site)) },
    { label: t('reloadSources'), icon: 'RotateCw', onClick: sites.reload },
    { separator: true },
    { label: t('otherClient'), icon: 'Key', onClick: async () => onState(await call('forgetClient')) },
    { label: t('logout'), icon: 'SignOut', onClick: async () => onState(await call('logout')) },
  ];
  return (
    <div data-panel-edge="" className="flex h-full min-h-0 flex-col">
      <Bar label={t('source')} value={site} onChange={setSaved}
        options={sites.data.map((s) => ({ value: s.siteUrl, label: siteLabel(s.siteUrl) }))}
        days={range} onDays={setDays} onRefresh={() => setRound((r) => r + 1)} menu={menu} />
      <ScrollArea className="min-h-0 flex-1" bodyClassName="flex flex-col gap-3 p-4">
        <SearchConsole key={site} site={site} days={range} round={round} onOpenUrl={openUrl} />
      </ScrollArea>
    </div>
  );
}

export default function SearchConsolePanel() {
  const call = useCall();
  const extension = useExtension();
  const [state, setState] = useState(undefined);

  useEffect(() => {
    call('state').then(setState, () => setState({ client: null, account: null }));
    return extension.on('state', setState);
  }, [call, extension]);

  if (state === undefined) return null;
  if (!state.client) return <div className="p-3"><ClientSetup onState={setState} /></div>;
  if (!state.account) return <div className="p-3"><Login clientId={state.client.clientId} onState={setState} /></div>;
  return <Sites email={state.account.email} onState={setState} />;
}

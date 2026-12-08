// Before there is anything to show: the user's own OAuth client (a "Desktop app" client from their Google Cloud
// project), then logging in with Google in the browser. Both as the Obelisk login: a title, one sentence, the fields
// and the button that does it. `onState` gets main.mjs's new state.
import { useState } from 'react';
import { useT } from 'stellar';
import { Button, Input } from 'stellar/ui';
import { useCall } from './useCall.js';

const CREDENTIALS = 'https://console.cloud.google.com/apis/credentials';

function Field({ label, ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <Input {...props} />
    </label>
  );
}

function Intro({ title, text }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="m-0 text-sm font-semibold">{title}</h3>
      <p className="m-0 text-muted-foreground">{text}</p>
    </div>
  );
}

/** Runs `fn` with busy and error state for a form. */
function useSubmit(fn) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e?.preventDefault();
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, submit };
}

export function ClientSetup({ onState }) {
  const t = useT();
  const call = useCall();
  const [values, setValues] = useState({ clientId: '', clientSecret: '' });
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));
  const { busy, error, submit } = useSubmit(async () => onState(await call('saveClient', values)));
  return (
    <form onSubmit={submit} className="flex w-full max-w-[400px] flex-col gap-3">
      <Intro title={t('clientTitle')} text={t('clientText')} />
      <Field label={t('clientId')} value={values.clientId} onChange={set('clientId')} autoFocus spellCheck={false}
        placeholder="…apps.googleusercontent.com" />
      <Field label={t('clientSecret')} type="password" value={values.clientSecret} onChange={set('clientSecret')} spellCheck={false} />
      {error && <p className="m-0 text-destructive [overflow-wrap:anywhere]">{error}</p>}
      <div className="flex gap-2">
        <Button type="button" icon="ExternalLink" onClick={() => call('openUrl', { url: CREDENTIALS })}>{t('openCloud')}</Button>
        <Button type="submit" variant="default" icon="Check" disabled={busy}>{t('save')}</Button>
      </div>
    </form>
  );
}

export function Login({ clientId, onState }) {
  const t = useT();
  const call = useCall();
  const { busy, error, submit } = useSubmit(async () => onState(await call('login', {})));
  const forget = async () => onState(await call('forgetClient'));
  return (
    <form onSubmit={submit} className="flex w-full max-w-[400px] flex-col gap-3">
      <Intro title={t('loginTitle')} text={busy ? t('loginWaiting') : t('loginText')} />
      <p className="m-0 truncate text-xs text-muted-foreground">{clientId}</p>
      {error && <p className="m-0 text-destructive [overflow-wrap:anywhere]">{error}</p>}
      <div className="flex gap-2">
        <Button type="button" onClick={forget} disabled={busy}>{t('otherClient')}</Button>
        <Button type="submit" variant="default" icon="SignIn" disabled={busy}>{t('login')}</Button>
      </div>
    </form>
  );
}

// What the panel shows when Google gave an error: the message and a button to try again. When an API is off in the
// user's Cloud project, the message has the page to turn it on: a button opens it.
import { useT } from 'stellar';
import { Button } from 'stellar/ui';
import { useCall } from './useCall.js';

const LINK = /https:\/\/console\.(?:cloud\.google|developers\.google)\.com\/\S+?(?=[.,)]?(?:\s|$))/;

export function Problem({ error, onRetry }) {
  const t = useT();
  const call = useCall();
  const link = error.kind === 'setup' ? LINK.exec(error.message)?.[0] : null;
  return (
    <div className="flex flex-col gap-3">
      <h3 className="m-0 text-sm font-semibold">{error.kind === 'setup' ? t('setupProblem') : t('problem')}</h3>
      <p className="m-0 text-muted-foreground [overflow-wrap:anywhere] select-text">{error.message}</p>
      <div className="flex gap-2">
        {link && <Button icon="ExternalLink" onClick={() => call('openUrl', { url: link })}>{t('turnOn')}</Button>}
        {onRetry && <Button icon="RotateCw" onClick={onRetry}>{t('retry')}</Button>}
      </div>
    </div>
  );
}

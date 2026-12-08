// Calling the extension's main code from a view: resolves with the answer's data, or throws an Error with the `kind`
// main.mjs gave ('auth', 'network', 'failed').
import { useCallback, useEffect, useState } from 'react';
import { useExtension } from 'stellar';

export function useCall() {
  const extension = useExtension();
  return useCallback(async (method, args) => {
    const result = await extension.call(method, args);
    if (result?.error) throw Object.assign(new Error(result.error.message), { kind: result.error.kind });
    return result && typeof result === 'object' && 'data' in result ? result.data : result;
  }, [extension]);
}

/** One answer of the API that follows `deps`: { data, error, reload }; data undefined until it is there. */
export function useAnswer(method, args, deps) {
  const call = useCall();
  const [state, setState] = useState({ data: undefined, error: null });
  const [round, setRound] = useState(0);
  useEffect(() => {
    let current = true;
    call(method, args).then(
      (data) => { if (current) setState({ data, error: null }); },
      (error) => { if (current) setState((s) => ({ data: s.data, error })); },
    );
    return () => { current = false; };
  }, [...deps, round]); // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: () => setRound((r) => r + 1) };
}

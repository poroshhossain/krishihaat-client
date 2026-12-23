"use client";

import { useCallback, useEffect, useState } from "react";

type State<T> = { data: T | null; loading: boolean; error: string | null };

/** Small client-side data hook with loading/error/refresh state. */
export function useDashboardData<T>(loader: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<State<T>>({ data: null, loading: true, error: null });
  const [nonce, setNonce] = useState(0);
  const refresh = useCallback(() => setNonce((value) => value + 1), []);
  const depsKey = JSON.stringify(deps);

  useEffect(() => {
    let active = true;
    const run = async () => {
      try {
        const result = await loader();
        if (active) setState({ data: result, loading: false, error: null });
      } catch (cause) {
        if (active) {
          setState({
            data: null,
            loading: false,
            error: cause instanceof Error ? cause.message : "Could not load data",
          });
        }
      }
    };
    void run();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [depsKey, nonce]);

  return { ...state, refresh };
}

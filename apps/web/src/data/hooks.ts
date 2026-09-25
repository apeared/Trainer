import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getVersion, subscribe } from './store';
import { LIVE } from './live';

export interface QueryState<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Fetches with `fn` and refetches whenever the data store changes (any mutation) or `key`
 * changes. Previous data stays visible while refetching, so tables don't flash.
 */
export function useQuery<T>(key: string, fn: () => Promise<T>): QueryState<T> {
  const storeVersion = useSyncExternalStore(subscribe, getVersion, getVersion);
  const [state, setState] = useState<{ data: T | undefined; loading: boolean; error: Error | null }>({ data: undefined, loading: true, error: null });
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current().then(
      (data) => live && setState({ data, loading: false, error: null }),
      (error: unknown) => live && setState((s) => ({ ...s, loading: false, error: error instanceof Error ? error : new Error(String(error)) })),
    );
    return () => {
      live = false;
    };
  }, [key, storeVersion, nonce]);
  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, refetch };
}

export interface MutationState<A extends unknown[], R> {
  run: (...args: A) => Promise<R>;
  pending: boolean;
  error: Error | null;
}

/** Wraps an API mutation with pending/error state; resolves with the API result. */
export function useMutation<A extends unknown[], R>(fn: (...args: A) => Promise<R>): MutationState<A, R> {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const run = useCallback(
    async (...args: A) => {
      setPending(true);
      setError(null);
      try {
        return await fn(...args);
      } catch (e) {
        const err = e instanceof Error ? e : new Error(String(e));
        setError(err);
        throw err;
      } finally {
        setPending(false);
      }
    },
    [fn],
  );
  return { run, pending, error };
}

const idle = (): Promise<never> => new Promise(() => {});

/**
 * Like `useQuery`, but only in live mode. In mock mode it never loads (`data` stays undefined), so
 * screens keep their built-in design data.
 */
export function useLiveQuery<T>(key: string, fn: () => Promise<T>): QueryState<T> {
  const q = useQuery(LIVE ? key : 'mock:' + key, LIVE ? fn : idle);
  return LIVE ? q : { data: undefined, loading: false, error: null, refetch: q.refetch };
}

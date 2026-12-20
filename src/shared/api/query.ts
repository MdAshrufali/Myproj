import React, { useState, useEffect, useCallback, useRef } from "react";

export function QueryClientProvider({ children }: { children: React.ReactNode }) {
  return React.createElement(React.Fragment, null, children);
}

export interface UseQueryResult<T> {
  data: T | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useQuery<T>({
  queryKey,
  queryFn,
  enabled = true,
}: {
  queryKey: unknown[];
  queryFn: () => Promise<T>;
  enabled?: boolean;
}): UseQueryResult<T> {
  const [data, setData] = useState<T | undefined>(undefined);
  const [isLoading, setIsLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<Error | null>(null);
  const serializedKey = JSON.stringify(queryKey);
  const fnRef = useRef(queryFn);
  fnRef.current = queryFn;

  const run = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fnRef.current();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, [enabled, serializedKey]);

  useEffect(() => {
    void run();
  }, [run]);

  return {
    data,
    isLoading,
    isError: error !== null,
    error,
    refetch: run,
  };
}

export function useMutation<TData, TVariables>({
  mutationFn,
  onSuccess,
  onError,
}: {
  mutationFn: (vars: TVariables) => Promise<TData>;
  onSuccess?: (data: TData, vars: TVariables) => void;
  onError?: (err: Error) => void;
}) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutateAsync = useCallback(
    async (vars: TVariables) => {
      setIsPending(true);
      setError(null);
      try {
        const result = await mutationFn(vars);
        onSuccess?.(result, vars);
        return result;
      } catch (err) {
        const e = err instanceof Error ? err : new Error(String(err));
        setError(e);
        onError?.(e);
        throw e;
      } finally {
        setIsPending(false);
      }
    },
    [mutationFn, onSuccess, onError]
  );

  return {
    mutate: (vars: TVariables) => {
      void mutateAsync(vars);
    },
    mutateAsync,
    isPending,
    error,
  };
}

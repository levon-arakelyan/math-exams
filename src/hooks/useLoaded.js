import { useEffect, useState } from 'react';

/** What a loader from storage/ has for `key`: { data, error }. Both are undefined while it loads. */
export function useLoaded(loader, key) {
  const [result, setResult] = useState({});

  useEffect(() => {
    if (loader.peek(key) !== undefined) return undefined;
    let isCurrent = true;
    loader.load(key).then(
      () => isCurrent && setResult({ key }),
      (error) => {
        console.error(error);
        if (isCurrent) setResult({ key, error });
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [loader, key]);

  return { data: loader.peek(key), error: result.key === key ? result.error : undefined };
}

import { useEffect, useState } from 'react';

/**
 * What `load(key)` returns: { data, error }. Both are undefined while it loads. It is asked again each time
 * the page is opened, so `load` must stay the same function.
 */
export function useRequest(load, key) {
  const [result, setResult] = useState({});
  useEffect(() => {
    let isCurrent = true;
    load(key).then(
      (data) => isCurrent && setResult({ key, load, data }),
      (error) => {
        console.error(error);
        if (isCurrent) setResult({ key, load, error });
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [load, key]);
  return result.key === key && result.load === load ? result : {};
}

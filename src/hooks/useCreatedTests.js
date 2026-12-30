import { useEffect, useState } from 'react';
import { createdTests } from '../storage/created-tests.js';

/** The created tests of a `list` from storage/created-tests.js, or undefined while they load. */
export function useCreatedTests(list = createdTests) {
  const [tests, setTests] = useState();
  useEffect(() => {
    let isCurrent = true;
    const read = () => list.get().then((saved) => isCurrent && setTests(saved));
    // Again when the page becomes visible, because they could change on another tab.
    const update = () => {
      if (document.visibilityState === 'visible') read();
    };
    read();
    document.addEventListener('visibilitychange', update);
    const unsubscribe = list.subscribe(setTests);
    return () => {
      isCurrent = false;
      document.removeEventListener('visibilitychange', update);
      unsubscribe();
    };
  }, [list]);
  return tests;
}

import { useEffect, useState } from 'react';
import { getCreatedTests, subscribeToCreatedTests } from '../storage/created-tests.js';

/** The tests made from the books in this browser, or undefined while they load. */
export function useCreatedTests() {
  const [tests, setTests] = useState();
  useEffect(() => {
    let isCurrent = true;
    const read = () => getCreatedTests().then((saved) => isCurrent && setTests(saved));
    // Again when the page becomes visible, because they could change on another tab.
    const update = () => {
      if (document.visibilityState === 'visible') read();
    };
    read();
    document.addEventListener('visibilitychange', update);
    const unsubscribe = subscribeToCreatedTests(setTests);
    return () => {
      isCurrent = false;
      document.removeEventListener('visibilitychange', update);
      unsubscribe();
    };
  }, []);
  return tests;
}

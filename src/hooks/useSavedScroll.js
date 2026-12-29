import { useLayoutEffect } from 'react';
import { usePageState } from './usePageState.jsx';

/** The element is scrolled to the same place when its page is opened again. */
export function useSavedScroll(ref, key) {
  const [top, setTop] = usePageState(key, 0);
  useLayoutEffect(() => {
    const element = ref.current;
    element.scrollTop = top;
    return () => setTop(element.scrollTop);
  }, []);
}

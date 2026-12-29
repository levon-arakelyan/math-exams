import { useEffect } from 'react';
import { SECTION_SCROLL_SPACE } from '../config/constants.js';

/**
 * Scrolls a list to its chosen item when `key` changes. Only the list scrolls, and only as far as
 * needed: scrollIntoView could also move the page.
 */
export function useKeepVisible(listRef, chosenRef, key) {
  useEffect(() => {
    const list = listRef.current;
    const chosen = chosenRef.current;
    if (!chosen) return;
    const top = chosen.offsetTop - SECTION_SCROLL_SPACE;
    const bottom = chosen.offsetTop + chosen.offsetHeight + SECTION_SCROLL_SPACE;
    list.scrollTop = Math.min(Math.max(list.scrollTop, bottom - list.clientHeight), top);
  }, [listRef, chosenRef, key]);
}

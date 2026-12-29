import { useEffect, useRef, useState } from 'react';
import { SCROLL_SPY_SPACE } from '../config/constants.js';

/** What a reader does to scroll, also with the scrollbar */
const SCROLL_INPUTS = ['wheel', 'touchmove', 'keydown', 'pointerdown'];

/**
 * Which part of a scrolled element is being read. `ids` are those of the parts, in their order.
 * `openPart` scrolls to one. It stays the current one until the reader scrolls: the last parts may
 * be too short to reach the top.
 */
export function useScrollSpy(scrollRef, ids) {
  const [currentId, setCurrentId] = useState(null);
  const isChosen = useRef(false);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return undefined;
    const update = () => {
      if (isChosen.current) return;
      const isAtEnd =
        scroller.scrollTop > 0 &&
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      const line = scroller.getBoundingClientRect().top + SCROLL_SPY_SPACE;
      const isRead = (id) => document.getElementById(id).getBoundingClientRect().top <= line;
      setCurrentId(isAtEnd ? ids.at(-1) : (ids.findLast(isRead) ?? ids[0]));
    };
    const release = () => {
      isChosen.current = false;
    };
    release();
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    SCROLL_INPUTS.forEach((type) => scroller.addEventListener(type, release, { passive: true }));
    return () => {
      scroller.removeEventListener('scroll', update);
      SCROLL_INPUTS.forEach((type) => scroller.removeEventListener(type, release));
    };
  }, [scrollRef, ids.join()]);

  const openPart = (id) => {
    isChosen.current = true;
    setCurrentId(id);
    document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return { currentId, openPart };
}

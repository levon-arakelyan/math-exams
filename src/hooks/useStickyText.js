import { useLayoutEffect, useState } from 'react';
import { STICKY_TEXT } from '../config/constants.js';

/** Where the text in `ref` is: `isSticky` if it is low enough to stay, `isStuck` while it stays. */
export function useStickyText(ref) {
  const [isSticky, setIsSticky] = useState(false);
  const [isStuck, setIsStuck] = useState(false);

  useLayoutEffect(() => {
    const text = ref.current;
    let scroller = null;

    const look = () => setIsStuck(getStart(scroller) >= text.getBoundingClientRect().top);
    const measure = () => {
      // In a narrow window the page scrolls instead of the card.
      const current = findScroller(text);
      if (current !== scroller) scroller?.style.removeProperty(STICKY_TEXT.HEIGHT_VARIABLE);
      scroller = current;
      const height = text.offsetHeight;
      const fits = height <= scroller.clientHeight * STICKY_TEXT.MAX_SHARE;
      scroller.style.setProperty(STICKY_TEXT.HEIGHT_VARIABLE, `${fits ? height : 0}px`);
      setIsSticky(fits);
      look();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(text);
    observer.observe(scroller);
    window.addEventListener('resize', measure);
    // Scrolling doesn't bubble, but it can be captured for every element.
    window.addEventListener('scroll', look, { capture: true, passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', look, { capture: true });
      scroller.style.removeProperty(STICKY_TEXT.HEIGHT_VARIABLE);
    };
  }, [ref]);

  return { isSticky, isStuck: isSticky && isStuck };
}

/** How many pixels at the top of `scroller` are covered by the text that stays there */
export const getStickyHeight = (scroller) =>
  Number.parseFloat(scroller.style.getPropertyValue(STICKY_TEXT.HEIGHT_VARIABLE)) || 0;

const getStart = (scroller) =>
  scroller === document.scrollingElement ? 0 : scroller.getBoundingClientRect().top;

function findScroller(element) {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body) break;
    if (['auto', 'scroll'].includes(getComputedStyle(parent).overflowY)) return parent;
  }
  return document.scrollingElement;
}

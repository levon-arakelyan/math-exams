import { useEffect } from 'react';

/** Here the arrow keys already have a meaning. */
const HAS_OWN_ARROWS =
  'input, select, textarea, dialog, .blackboard, .calculator, [role="separator"], [popover]';

/** The left and right arrow keys, except in fields, windows and tools. */
export function useArrowKeys({ onLeft, onRight }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target.closest(HAS_OWN_ARROWS)) return;
      if (event.key === 'ArrowLeft') onLeft();
      if (event.key === 'ArrowRight') onRight();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onLeft, onRight]);
}

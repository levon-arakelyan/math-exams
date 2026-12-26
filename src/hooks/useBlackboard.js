import { useRef, useState } from 'react';
import { NARROW_SCREEN } from '../config/constants.js';
import { useMediaQuery } from './useMediaQuery.js';

/**
 * If the blackboard is open, for BlackboardButton and Blackboard. `isBeside` is true if it is open
 * next to the questions; on narrower screens it covers the page instead.
 */
export function useBlackboard() {
  const buttonRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const isNarrow = useMediaQuery(NARROW_SCREEN);

  return {
    buttonRef,
    isOpen,
    isBeside: isOpen && !isNarrow,
    toggle: () => setIsOpen(!isOpen),
    close: () => {
      setIsOpen(false);
      buttonRef.current.focus();
    },
  };
}

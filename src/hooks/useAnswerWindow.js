import { useState } from 'react';
import { NARROW_SCREEN } from '../config/constants.js';
import { useMediaQuery } from './useMediaQuery.js';

/**
 * The questions apart from their condition: in the place of the blackboard, or one at a time below
 * the condition on narrow screens. `page` is the open exercise, and `board` is from useBlackboard,
 * where there is one. Once opened, it is also there for the next exercises.
 */
export function useAnswerWindow(page, board) {
  const [isOpen, setIsOpen] = useState(false);
  /** The element for the questions. They are rendered into it from the exercise. */
  const [host, setHost] = useState(null);
  const isNarrow = useMediaQuery(NARROW_SCREEN);

  // Without a condition, nothing would be left next to the questions.
  const isAvailable = Boolean(page?.exercise?.condition);
  const isActive = isOpen && isAvailable && !board?.isOpen;

  const close = () => setIsOpen(false);
  const toggle = () => {
    if (isActive) return close();
    // They have the same place.
    if (board?.isOpen) board.toggle();
    setIsOpen(true);
  };

  return {
    isOpen,
    isAvailable,
    isActive,
    isBeside: isActive && !isNarrow,
    isStepped: isActive && isNarrow,
    toggle,
    close,
    host,
    setHost,
  };
}

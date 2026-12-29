import { useEffect, useRef, useState } from 'react';
import { usePageState } from './usePageState.jsx';

/**
 * The panel on the left. With `isAlwaysThere` it has its own place and is open until it is closed.
 * Otherwise it would cover the page, so it is closed until it is asked for. `id` is also its element.
 */
export function usePanel(id, isAlwaysThere) {
  const [isOpenBeside, setIsOpenBeside] = usePageState(id, true);
  const [isOpenOver, setIsOpenOver] = useState(false);
  const isOpen = isAlwaysThere ? isOpenBeside : isOpenOver;
  const openButtonRef = useRef(null);
  const closeButtonRef = useRef(null);
  const isToggled = useRef(false);

  // The button that was used is gone, so the keyboard continues from the one that replaced it.
  useEffect(() => {
    if (isToggled.current) (isOpen ? closeButtonRef : openButtonRef).current?.focus();
    isToggled.current = false;
  }, [isOpen]);

  const toggle = () => {
    isToggled.current = true;
    (isAlwaysThere ? setIsOpenBeside : setIsOpenOver)(!isOpen);
  };
  return {
    id,
    isOpen,
    toggle,
    /** Only where it covers the page */
    uncoverPage: () => setIsOpenOver(false),
    openButtonRef,
    closeButtonRef,
    /** For both buttons */
    buttonProps: { panelId: id, isOpen, onClick: toggle },
  };
}

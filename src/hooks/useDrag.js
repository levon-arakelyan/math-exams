import { useEffect, useEffectEvent, useRef, useState } from 'react';

const limit = (value, max) => Math.max(0, Math.min(value, max));

/**
 * Lets a fixed element be moved by its handle, but not out of the window. Until then `style` is
 * undefined, and the element is where its CSS puts it. Call `keepInside` when it is shown again.
 */
export function useDrag(ref) {
  const [position, setPosition] = useState(null);
  /** Where the pointer holds the element, or null while it isn't dragged. */
  const gripRef = useRef(null);

  const moveTo = (left, top) => {
    const { offsetWidth, offsetHeight } = ref.current;
    const { clientWidth, clientHeight } = document.documentElement;
    setPosition({
      left: limit(left, clientWidth - offsetWidth),
      top: limit(top, clientHeight - offsetHeight),
    });
  };

  const keepInside = () => {
    if (position && ref.current.offsetWidth) moveTo(position.left, position.top);
  };

  const onResize = useEffectEvent(keepInside);
  useEffect(() => {
    const listener = () => onResize();
    window.addEventListener('resize', listener);
    return () => window.removeEventListener('resize', listener);
  }, []);

  const stop = () => {
    gripRef.current = null;
  };

  const handleProps = {
    onPointerDown: (event) => {
      if (event.button !== 0 || event.target.closest('button')) return;
      const { left, top } = ref.current.getBoundingClientRect();
      gripRef.current = { x: event.clientX - left, y: event.clientY - top };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event) => {
      const grip = gripRef.current;
      if (grip) moveTo(event.clientX - grip.x, event.clientY - grip.y);
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  };

  const style = position ? { ...position, right: 'auto', bottom: 'auto' } : undefined;
  return { style, handleProps, keepInside };
}

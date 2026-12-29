import { useLayoutEffect, useState } from 'react';

/** Whether the content of the element in `ref` fits into its width. */
export function useIsFitting(ref) {
  const [isFitting, setIsFitting] = useState(true);

  useLayoutEffect(() => {
    const element = ref.current;
    const measure = () => setIsFitting(element.scrollWidth <= element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    // The content can also change its width, for example when a font is loaded.
    element.querySelectorAll('*').forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [ref]);

  return isFitting;
}

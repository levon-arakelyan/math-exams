import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getPageStatus } from '../../services/exercises.js';

/** An odd number of squares, so the current one can stand exactly in the middle. */
const toOdd = (count) => Math.max(1, count % 2 === 0 ? count - 1 : count);

/** How many of the squares fit in the strip. */
function useCapacity(stripRef) {
  const [capacity, setCapacity] = useState(1);
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const gap = parseFloat(getComputedStyle(strip).columnGap);
      const squareWidth = strip.firstElementChild.offsetWidth;
      const count = Math.floor((contentRect.width + gap) / (squareWidth + gap));
      // At once, so the row is never painted with the wrong number of squares.
      flushSync(() => setCapacity(toOdd(count)));
    });
    observer.observe(strip);
    return () => observer.disconnect();
  }, [stripRef]);
  return capacity;
}

/** One row: first, previous, as many squares as fit, next, last. A square is a page. */
export function QuestionNavigator({ label, pages, index, onSelect }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const stripRef = useRef(null);
  const capacity = useCapacity(stripRef);

  // The current question is in the middle, except near either end of the list.
  const last = pages.length - 1;
  const lastStart = Math.max(0, pages.length - capacity);
  const start = Math.min(Math.max(0, index - Math.floor(capacity / 2)), lastStart);

  const arrow = (icon, title, target, isDisabled) => (
    <button
      type="button"
      className="jump"
      title={title}
      aria-label={title}
      disabled={isDisabled}
      onClick={() => onSelect(target)}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  return (
    <nav className="navigator" aria-label={label}>
      {arrow(ICONS.FIRST, t('practice.goFirst'), 0, index === 0)}
      {arrow(ICONS.PREVIOUS, t('practice.goPrevious'), index - 1, index === 0)}
      <div ref={stripRef} className="navigator-strip">
        {pages.slice(start, start + capacity).map((page, i) => {
          const position = start + i;
          const status = getPageStatus(page, progress);
          return (
            <button
              key={page.id}
              type="button"
              className={`jump is-${status}`}
              aria-label={t(page.exercise ? 'practice.jumpToExercise' : 'practice.jumpTo', {
                number: position + 1,
                status: t(`status.${status}`),
              })}
              aria-current={position === index ? 'true' : undefined}
              onClick={() => onSelect(position)}
            >
              {position + 1}
            </button>
          );
        })}
      </div>
      {arrow(ICONS.NEXT, t('practice.goNext'), index + 1, index === last)}
      {arrow(ICONS.LAST, t('practice.goLast'), last, index === last)}
    </nav>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { NAVIGATOR } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getPageStatus } from '../../services/exercises.js';

/** An odd number of squares, so the current one can stand exactly in the middle. */
const toOdd = (count) => Math.max(1, count % 2 === 0 ? count - 1 : count);

/** The distance from the start of the first child to the end of the last one. */
const getSpan = ({ firstElementChild, lastElementChild }) =>
  lastElementChild.getBoundingClientRect().right - firstElementChild.getBoundingClientRect().left;

/** How many squares to show: as many as fit between the arrows, up to the maximum. */
function useCapacity(rowRef, stripRef) {
  const [capacity, setCapacity] = useState(1);
  useLayoutEffect(() => {
    const row = rowRef.current;
    const strip = stripRef.current;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const squareWidth = strip.firstElementChild.offsetWidth;
      const takenByArrows = getSpan(row) - getSpan(strip);
      const count = Math.floor((contentRect.width - takenByArrows) / squareWidth);
      // At once, so the row is never painted with the wrong number of squares.
      flushSync(() => setCapacity(toOdd(Math.min(count, NAVIGATOR.MAX_SQUARES))));
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [rowRef, stripRef]);
  return capacity;
}

/**
 * One row: first, previous, the squares, next, last. A square is a page. The first and last squares
 * show dots instead of their number when there are more pages behind them.
 */
export function QuestionNavigator({ pages, index, onSelect }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const rowRef = useRef(null);
  const stripRef = useRef(null);
  const capacity = useCapacity(rowRef, stripRef);

  // The current question is in the middle, except near either end of the list.
  const last = pages.length - 1;
  const lastStart = Math.max(0, pages.length - capacity);
  const start = Math.min(Math.max(0, index - Math.floor(capacity / 2)), lastStart);
  const end = Math.min(start + capacity, pages.length) - 1;
  const hasDots = (position) =>
    capacity >= NAVIGATOR.MIN_SQUARES_WITH_DOTS &&
    ((position === start && start > 0) || (position === end && end < last));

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
    <nav ref={rowRef} className="navigator" aria-label={t('practice.navigator')}>
      {arrow(ICONS.FIRST, t('practice.goFirst'), 0, index === 0)}
      {arrow(ICONS.PREVIOUS, t('practice.goPrevious'), index - 1, index === 0)}
      <div ref={stripRef} className="navigator-strip">
        {pages.slice(start, end + 1).map((page, i) => {
          const position = start + i;
          const status = getPageStatus(page, progress);
          return (
            <button
              key={page.id}
              type="button"
              className={hasDots(position) ? 'jump' : `jump is-${status}`}
              aria-label={t(page.exercise ? 'practice.jumpToExercise' : 'practice.jumpTo', {
                number: position + 1,
                status: t(`status.${status}`),
              })}
              aria-current={position === index ? 'true' : undefined}
              onClick={() => onSelect(position)}
            >
              {hasDots(position) ? <FontAwesomeIcon icon={ICONS.MORE} /> : position + 1}
            </button>
          );
        })}
      </div>
      {arrow(ICONS.NEXT, t('practice.goNext'), index + 1, index === last)}
      {arrow(ICONS.LAST, t('practice.goLast'), last, index === last)}
    </nav>
  );
}

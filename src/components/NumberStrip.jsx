import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NARROW_SCREEN, NUMBER_ROW } from '../config/constants.js';
import { ICONS } from '../config/icons.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

const { GAP, ARROW, MIN_WIDTH, MIN_WIDTH_NARROW, MIN_WIDTH_WIDE } = NUMBER_ROW;

/** The width of an element, also after it changes. */
function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const measure = () => setWidth(ref.current.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

const findColumns = ({ COLUMNS, MIN_WIDTH: min }, width) =>
  COLUMNS.find((count) => count * (min + GAP) - GAP <= width) ?? COLUMNS.at(-1);

/**
 * Numbers in one row: `items` are { id, number, status, name, title, isOpen }. Without
 * `isOpen`, only the item `openId` is open. `isWide` is for long numbers. If they don't fit,
 * arrows turn the row, which shows the item `openId` again when another one is opened. With a `grid`,
 * { COLUMNS, MIN_WIDTH }, all of them are shown, in as many rows as they need. `children` stand below.
 */
export function NumberStrip({ items, openId, label, onOpen, grid, isWide = false, children }) {
  const { t } = useTranslation();
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  const rowRef = useRef(null);
  const width = useWidth(rowRef);

  const shortWidth = isNarrow ? MIN_WIDTH_NARROW : MIN_WIDTH;
  const minWidth = isWide ? MIN_WIDTH_WIDE : shortWidth;
  const countIn = (space) => Math.max(1, Math.floor((space + GAP) / (minWidth + GAP)));
  const hasArrows = !grid && items.length > countIn(width);
  const columns = grid
    ? findColumns(grid, width)
    : countIn(hasArrows ? width - 2 * (ARROW + GAP) : width);
  const size = grid ? Math.max(1, items.length) : columns;
  const isGrid = Boolean(grid) && items.length > columns;
  const lastPart = Math.ceil(items.length / size) - 1;

  const openIndex = Math.max(0, items.findIndex(({ id }) => id === openId));
  const ownPart = Math.floor(openIndex / size);
  const rowKey = [openId, openIndex, items.length, size].join(' ');
  const [turned, setTurned] = useState({ rowKey, part: ownPart });
  if (turned.rowKey !== rowKey) setTurned({ rowKey, part: ownPart });
  const part = turned.rowKey === rowKey ? turned.part : ownPart;

  const arrow = (icon, title, target) =>
    hasArrows && (
      <button
        type="button"
        className="number-turn"
        title={title}
        aria-label={title}
        disabled={target < 0 || target > lastPart}
        onClick={() => setTurned({ rowKey, part: target })}
      >
        <FontAwesomeIcon icon={icon} />
      </button>
    );

  return (
    <div className="number-area">
      <div
        ref={rowRef}
        className="number-row"
        role="group"
        aria-label={label}
        style={{ '--gap': `${GAP}px`, '--arrow': `${ARROW}px`, '--columns': columns }}
      >
        {arrow(ICONS.TURN_BACK, t('shtemaran.previousNumbers'), part - 1)}
        <div className={isGrid ? 'number-squares is-grid' : 'number-squares'}>
          {items.slice(part * size, (part + 1) * size).map((item) => (
            <button
              key={item.id}
              type="button"
              className={`number-square is-${item.status}`}
              title={item.title}
              aria-label={item.name}
              aria-current={(item.isOpen ?? item.id === openId) ? 'true' : undefined}
              onClick={() => onOpen(item.id)}
            >
              {item.number}
            </button>
          ))}
        </div>
        {arrow(ICONS.TURN_FORWARD, t('shtemaran.nextNumbers'), part + 1)}
      </div>
      {children}
    </div>
  );
}

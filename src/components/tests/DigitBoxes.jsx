import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { DIGIT } from '../../config/blank-layout.js';
import { BLANK, NOT_DIGITS } from '../../config/tests.js';
import { DigitBox } from './DigitBox.jsx';
import { toPlace } from './toPlace.js';

const { EMPTY_DIGIT } = BLANK;

/** Room for the frames around the boxes */
const MARGIN = 2 * DIGIT.FRAME + 2;

/**
 * One field per digit, with its box drawn below it. A written digit is final, and after it the next
 * empty box is chosen. `x` and `y` are the center of the first box on the blank. `value` has a space
 * for every empty box. Without `onChange` nothing can be written.
 */
export function DigitBoxes({ x, y, length, framedCount = 0, value, label, onChange }) {
  const { t } = useTranslation();
  const groupRef = useRef(null);
  // Older answers were saved without spaces and stood at the right.
  const digits = [...value.padStart(length, EMPTY_DIGIT)];
  const isEmpty = (i) => digits[i] === EMPTY_DIGIT;

  const choose = (i) => groupRef.current.querySelectorAll('input')[i]?.focus();
  /** Writes what was typed or pasted into the empty boxes from box `i` on. */
  const write = (i, text) => {
    const free = digits.map((_, box) => box).filter((box) => box >= i && isEmpty(box));
    const typed = [...text.replace(NOT_DIGITS, '')];
    if (typed.length === 0) return;
    const next = [...digits];
    typed.slice(0, free.length).forEach((digit, k) => {
      next[free[k]] = digit;
    });
    onChange(next.join(''));
    choose(free[typed.length]);
  };
  /** To the nearest empty box in this direction */
  const move = (i, direction) => {
    let target = i + direction;
    while (target >= 0 && target < length && !isEmpty(target)) target += direction;
    choose(target);
  };
  const press = (event, i) => {
    if (event.key === 'ArrowLeft') move(i, -1);
    if (event.key === 'ArrowRight') move(i, 1);
  };

  const width = DIGIT.WIDTH + (length - 1) * DIGIT.STEP + 2 * MARGIN;
  const height = DIGIT.HEIGHT + 2 * MARGIN;
  const place = toPlace(x + ((length - 1) * DIGIT.STEP) / 2, y, width, height);
  return (
    <div ref={groupRef} role="group" aria-label={label} className="digits" style={place}>
      <svg viewBox={`${-DIGIT.WIDTH / 2 - MARGIN} ${-height / 2} ${width} ${height}`} aria-hidden="true">
        {digits.map((digit, i) => (
          <DigitBox
            key={i}
            digit={isEmpty(i) ? undefined : digit}
            x={i * DIGIT.STEP}
            y={0}
            isFramed={i < framedCount}
          />
        ))}
      </svg>
      {digits.map((digit, i) => (
        // The space around a box also belongs to it, because the boxes are small on phones.
        <label
          key={i}
          className="digit"
          style={toPlace(MARGIN + DIGIT.WIDTH / 2 + i * DIGIT.STEP, height / 2, DIGIT.STEP, height)}
        >
          <input
            style={{ '--width': DIGIT.WIDTH, '--height': DIGIT.HEIGHT }}
            inputMode="numeric"
            autoComplete="off"
            aria-label={t('tests.digit', { name: label, index: i + 1 })}
            value={isEmpty(i) ? '' : digit}
            disabled={!onChange || !isEmpty(i)}
            onChange={(event) => write(i, event.target.value)}
            onKeyDown={(event) => press(event, i)}
          />
        </label>
      ))}
    </div>
  );
}

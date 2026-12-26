import { DIGIT } from '../../config/blank-layout.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { DigitBox } from './DigitBox.jsx';
import { toPlace } from './toPlace.js';

/** Room for the frames around the boxes */
const MARGIN = 2 * DIGIT.FRAME + 2;

/**
 * One box per digit. An invisible field above them takes what is typed. `x` and `y` are the center
 * of the first box on the blank. A number stands at the right, as on a calculator. The second argument
 * of `onChange` is true when the number is done: with Enter, by leaving it, or when all boxes are full.
 */
export function DigitBoxes({
  x,
  y,
  length,
  framedCount = 0,
  value,
  look,
  label,
  isDisabled,
  onChange,
}) {
  const type = (event) => {
    const next = event.target.value.replace(NOT_DIGITS, '').slice(0, length);
    onChange(next, next.length === length);
  };
  const finish = () => {
    if (value && !isDisabled) onChange(value, true);
  };
  const emptyCount = length - value.length;
  const width = DIGIT.WIDTH + (length - 1) * DIGIT.STEP + 2 * MARGIN;
  const height = DIGIT.HEIGHT + 2 * MARGIN;
  const place = toPlace(x + ((length - 1) * DIGIT.STEP) / 2, y, width, height);
  return (
    <label className={`digits ${look}`} style={place}>
      <svg viewBox={`${-DIGIT.WIDTH / 2 - MARGIN} ${-height / 2} ${width} ${height}`} aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <DigitBox key={i} digit={value[i - emptyCount]} x={i * DIGIT.STEP} y={0} isFramed={i < framedCount} />
        ))}
      </svg>
      <input
        inputMode="numeric"
        autoComplete="off"
        aria-label={label}
        maxLength={length}
        value={value}
        disabled={isDisabled}
        onChange={type}
        onBlur={finish}
        onKeyDown={(event) => event.key === 'Enter' && finish()}
      />
    </label>
  );
}

import { DIGIT, DIGIT_LINES } from '../../config/blank-layout.js';

const { WIDTH, HEIGHT, FRAME, FRAME_RADIUS } = DIGIT;

/** A dotted box with a digit in it, written along its lines. `x` and `y` are its center. */
export const DigitBox = ({ digit, x, y, isFramed }) => (
  <g className="digit-box" transform={`translate(${x - WIDTH / 2} ${y - HEIGHT / 2})`}>
    {isFramed && (
      <rect
        className="digit-frame"
        x={-FRAME}
        y={-2 * FRAME}
        width={WIDTH + 2 * FRAME}
        height={HEIGHT + 4 * FRAME}
        rx={FRAME_RADIUS}
      />
    )}
    <rect className="digit-paper" width={WIDTH} height={HEIGHT} />
    {digit !== undefined && <path className="digit-ink" d={DIGIT_LINES[digit].join('')} />}
    <path className="digit-dots" d={`M0 0H${WIDTH}V${HEIGHT}H0ZM0 ${HEIGHT / 2}H${WIDTH}`} />
  </g>
);

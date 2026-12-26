import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ICONS } from '../../config/icons.js';
import { toPlace } from './toPlace.js';

/** The look of a box: a draft or a final mark, faded if it was corrected. */
const getLook = ({ value, isInked, isFaded }, row) =>
  [value === row && (isInked ? 'is-inked' : 'is-draft'), isFaded && 'is-faded']
    .filter(Boolean)
    .join(' ');

/**
 * Boxes for a cross, one below the other. `mark` is { value, isInked, isFaded, onMark },
 * and `rows` are what can be chosen: { value, label }. Without `onMark` nothing can be marked.
 * `x` and `y` are the center of the first box, and `step` is the distance to the next one.
 */
export const MarkColumn = ({ name, mark, rows, x, y, step }) =>
  rows.map(({ value, label }, i) => (
    <button
      key={value}
      type="button"
      className={`mark ${getLook(mark, value)}`}
      style={toPlace(x, y + i * step)}
      aria-label={`${name}, ${label}`}
      aria-pressed={mark.value === value}
      disabled={!mark.onMark || mark.isInked}
      onClick={() => mark.onMark(mark.value === value ? '' : value)}
    >
      {mark.value === value && <FontAwesomeIcon icon={ICONS.REMOVE} />}
    </button>
  ));

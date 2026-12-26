import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ICONS } from '../../config/icons.js';
import { toPlace } from './toPlace.js';

/**
 * Boxes for a cross, one below the other. `mark` is { value, onMark },
 * and `rows` are what can be chosen: { value, label }. Without `onMark` nothing can be marked.
 * `x` and `y` are the center of the first box, and `step` is the distance to the next one.
 */
export const MarkColumn = ({ name, mark, rows, x, y, step }) =>
  rows.map(({ value, label }, i) => (
    <button
      key={value}
      type="button"
      className={mark.value === value ? 'mark is-inked' : 'mark'}
      style={toPlace(x, y + i * step)}
      aria-label={`${name}, ${label}`}
      aria-pressed={mark.value === value}
      disabled={!mark.onMark || mark.value !== ''}
      onClick={() => mark.onMark(value, true)}
    >
      {mark.value === value && <FontAwesomeIcon icon={ICONS.REMOVE} />}
    </button>
  ));

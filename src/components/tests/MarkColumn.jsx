import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { STATUS } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { getAnswerStatus } from '../../services/test-score.js';
import { toPlace } from './toPlace.js';

/** The look of a box: a draft, a confirmed mark, or after the test a right or wrong one. */
const getLook = ({ value, isInked, answer }, row) => {
  if (value !== row) return answer === row ? 'is-answer' : '';
  if (answer === undefined) return isInked ? 'is-inked' : 'is-draft';
  const status = getAnswerStatus(value, answer);
  return status === STATUS.UNANSWERED ? 'is-inked' : `is-inked is-${status}`;
};

/**
 * Boxes for a cross, one below the other. `mark` is { value, isInked, isCorrected, answer, onMark },
 * and `rows` are what can be chosen: { value, label }. Without `onMark` nothing can be marked.
 * `x` and `y` are the center of the first box, and `step` is the distance to the next one.
 */
export const MarkColumn = ({ name, mark, rows, x, y, step }) =>
  rows.map(({ value, label }, i) => (
    <button
      key={value}
      type="button"
      className={`mark ${getLook(mark, value)} ${mark.isCorrected ? 'is-corrected' : ''}`}
      style={toPlace(x, y + i * step)}
      aria-label={`${name}, ${label}`}
      aria-pressed={mark.value === value}
      disabled={!mark.onMark || mark.isInked}
      onClick={() => mark.onMark(mark.value === value ? '' : value)}
    >
      {mark.value === value && <FontAwesomeIcon icon={ICONS.REMOVE} />}
    </button>
  ));

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { MAX_SEARCH_LENGTH } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';

/**
 * A search with an icon in it. The empty field says `label`, or `placeholder` in a Field, which has the
 * name above it.
 */
export function IconSearch({ label, placeholder = label, value, onChange }) {
  return (
    <span className="icon-search">
      <FontAwesomeIcon icon={ICONS.SEARCH} />
      <input
        type="search"
        className="input"
        maxLength={MAX_SEARCH_LENGTH}
        placeholder={placeholder}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  );
}

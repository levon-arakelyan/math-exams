import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/** A small button with only an icon. `label` is read aloud and shown when the mouse is over it. */
export const IconButton = ({ icon, label, isDisabled = false, onClick }) => (
  <button
    type="button"
    className="admin-icon-button"
    aria-label={label}
    title={label}
    disabled={isDisabled}
    onClick={onClick}
  >
    <FontAwesomeIcon icon={icon} />
  </button>
);

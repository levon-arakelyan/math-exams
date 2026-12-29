import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

/** Opens and closes the panel with the chapters. With `isIcon`, its label is not shown. */
export function PanelButton({ ref, panelId, isOpen, icon, label, isIcon = false, onClick }) {
  return (
    <button
      ref={ref}
      type="button"
      className={isIcon ? 'button panel-button is-icon' : 'button panel-button'}
      aria-controls={panelId}
      aria-expanded={isOpen}
      aria-label={label}
      title={isIcon ? label : undefined}
      onClick={onClick}
    >
      <FontAwesomeIcon icon={icon} />
      {!isIcon && <span>{label}</span>}
    </button>
  );
}

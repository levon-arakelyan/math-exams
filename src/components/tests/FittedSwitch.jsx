import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { ICONS } from '../../config/icons.js';
import { useIsFitting } from '../../hooks/useIsFitting.js';
import { ViewSwitch } from './ViewSwitch.jsx';

const MENU_ID = 'view-menu';

/**
 * Like ViewSwitch, but where its buttons don't fit in a row, only the chosen one is visible, and it
 * opens a menu with all of them, like ExamMenu.
 */
export function FittedSwitch({ label, views, value, onChange }) {
  const rowRef = useRef(null);
  const menuRef = useRef(null);
  const isFitting = useIsFitting(rowRef);
  return (
    <div className="fitted-switch">
      {/* It stays in the page when it is hidden, to find out when it fits again. */}
      <div ref={rowRef} className="fitted-switch-row" inert={!isFitting}>
        <ViewSwitch label={label} views={views} value={value} onChange={onChange} />
      </div>
      {!isFitting && (
        <>
          <button type="button" className="exam-menu-button is-view-menu" popoverTarget={MENU_ID}>
            {views.find(({ id }) => id === value).name}
            <FontAwesomeIcon icon={ICONS.OPEN} />
          </button>
          <div
            ref={menuRef}
            id={MENU_ID}
            popover="auto"
            className="exam-menu is-view-menu"
            role="group"
            aria-label={label}
          >
            {views.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                aria-current={id === value || undefined}
                onClick={() => {
                  menuRef.current.hidePopover();
                  onChange(id);
                }}
              >
                {name}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

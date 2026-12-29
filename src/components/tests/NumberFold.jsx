import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** The numbers of the questions (`children`), with a button on their lower border that hides them. */
export function NumberFold({ children }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(true);
  const title = t(isOpen ? 'tests.closeNumbers' : 'tests.openNumbers');

  return (
    <div className={isOpen ? 'number-fold' : 'number-fold is-closed'}>
      <div className="number-fold-content" inert={!isOpen}>
        {children}
      </div>
      <button
        type="button"
        className="number-fold-button"
        title={title}
        aria-label={title}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <FontAwesomeIcon icon={ICONS.UP} />
      </button>
    </div>
  );
}

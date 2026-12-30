import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { Modal } from '../Modal.jsx';

/** The button that removes a created test from the list, after a question */
export function RemoveTest({ name, onRemove }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('tests.created.remove', { name });
  return (
    <>
      <button
        type="button"
        className="test-download"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.CLEAR} />
      </button>
      {isOpen && (
        <Modal
          title={t('tests.created.removeTitle')}
          submitText={t('tests.created.removeSubmit')}
          hasCancel
          onSubmit={onRemove}
          onClose={() => setIsOpen(false)}
        >
          <p>{t('tests.created.removeNote', { name })}</p>
        </Modal>
      )}
    </>
  );
}

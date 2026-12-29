import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { MIASNAKAN_ID } from '../../config/exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';

/**
 * Opens a window with two ways to a new test from the books: it is made automatically, or the user
 * chooses its questions on another page. `creation` is from useTestCreation.
 */
export function CreateTestButton({ creation: { create, isUsedUp } }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('tests.created.create');
  const choose = () => navigate(generatePath(ROUTES.NEW_TEST, { examId: MIASNAKAN_ID }));

  const renderWay = (id, onClick) => (
    <button type="button" className="create-way" disabled={!onClick} onClick={onClick}>
      <strong>{t(`tests.created.ways.${id}.name`)}</strong>
      <span>{t(`tests.created.ways.${id}.note`)}</span>
    </button>
  );
  return (
    <>
      <button
        type="button"
        className="button is-primary"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.ADD} /> <span>{label}</span>
      </button>
      {isOpen && (
        <Modal title={label} onClose={() => setIsOpen(false)}>
          {renderWay('automatic', create)}
          {isUsedUp && <Notice>{t('tests.created.usedUp')}</Notice>}
          {renderWay('chosen', choose)}
        </Modal>
      )}
    </>
  );
}

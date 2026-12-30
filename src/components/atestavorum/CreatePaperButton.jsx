import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { DEFAULT_SPLIT } from '../../config/atestavorum-created.js';
import { ATESTAVORUM_ID } from '../../config/atestavorum.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { createPaper, fillPaper } from '../../services/atestavorum-created.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { SplitFields } from './SplitFields.jsx';

/**
 * Opens a window with two ways to a new test from the question bank: it is made automatically, with the
 * chosen numbers of questions with and without options, or the user chooses its questions on another
 * page. `bank` is from usePaperBank.
 */
export function CreatePaperButton({ bank }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('tests.created.create');
  const choose = () => navigate(generatePath(ROUTES.NEW_TEST, { examId: ATESTAVORUM_ID }));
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
          {bank.items && bank.usedIds && <AutomaticWay bank={bank} />}
          <button type="button" className="create-way" onClick={choose}>
            <strong>{t('tests.created.ways.chosen.name')}</strong>
            <span>{t('tests.created.ways.chosen.note')}</span>
          </button>
        </Modal>
      )}
    </>
  );
}

function AutomaticWay({ bank: { items, usedIds } }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [split, setSplit] = useState(DEFAULT_SPLIT);
  // The questions are chosen before the button is pressed, to know if some of them were already used.
  const [chosen, setChosen] = useState(() => fillPaper(items, usedIds, [], split));
  const change = (next) => {
    setSplit(next);
    setChosen(fillPaper(items, usedIds, [], next));
  };
  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(
      generatePath(ROUTES.TEST, { examId: ATESTAVORUM_ID, testId: createPaper(items, chosen) }),
    );
  return (
    <section className="create-way">
      <strong>{t('tests.created.ways.automatic.name')}</strong>
      <span>{t('atestavorum.created.automaticNote')}</span>
      <SplitFields split={split} onChange={change} />
      {chosen.some(({ id }) => usedIds.has(id)) && (
        <Notice>{t('atestavorum.created.usedUp')}</Notice>
      )}
      <button type="button" className="button is-primary" onClick={create}>
        {t('atestavorum.newTest.create')}
      </button>
    </section>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { EXAM_TESTS, MODULE_ROUTE } from '../../config/exam-tests.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import {
  createExamTest,
  getExamMinutes,
  getExamQuestionCount,
  pickExamTest,
} from '../../services/exam-tests.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';

/**
 * Opens a window with two ways to a new test: it is made automatically, or the user chooses its
 * questions on another page. `bank` is from useExamBank.
 */
export function CreateExamTestButton({ bank }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('tests.created.create');
  const choose = () => navigate(generatePath(ROUTES.NEW_TEST, { examId: bank.exam.id }));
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

/** With modules that can adapt, the user chooses if they do. */
function AutomaticWay({ bank }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id: examId } = bank.exam;
  const [route, setRoute] = useState(MODULE_ROUTE.ADAPTIVE);
  // The questions are chosen before the button is pressed, to know if some of them were already used.
  const [picked, setPicked] = useState(() => pickExamTest(bank, route));
  const changeRoute = (next) => {
    setRoute(next);
    setPicked(pickExamTest(bank, next));
  };
  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(generatePath(ROUTES.TEST, { examId, testId: createExamTest(examId, picked) }));
  return (
    <section className="create-way">
      <strong>{t('tests.created.ways.automatic.name')}</strong>
      <span>
        {t('examTests.automaticNote', {
          count: getExamQuestionCount(examId),
          minutes: getExamMinutes(examId),
        })}
      </span>
      {EXAM_TESTS[examId].easierModule && (
        <div className="route-choice">
          <span className="field-label">{t('examTests.route.label')}</span>
          <ViewSwitch
            label={t('examTests.route.label')}
            views={Object.values(MODULE_ROUTE).map((id) => ({
              id,
              name: t(`examTests.route.${id}.name`),
            }))}
            value={route}
            onChange={changeRoute}
          />
          <p className="hint">{t(`examTests.route.${route}.note`)}</p>
        </div>
      )}
      {picked.items.some(({ id }) => bank.usedIds.has(id)) && (
        <Notice>{t('examTests.usedUp')}</Notice>
      )}
      <button type="button" className="button is-primary" onClick={create}>
        {t('newTest.create')}
      </button>
    </section>
  );
}

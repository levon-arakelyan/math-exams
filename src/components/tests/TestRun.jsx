import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { TEST_LANGUAGE, TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useAnswerWindow } from '../../hooks/useAnswerWindow.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import { useBooklet } from '../../hooks/useBooklet.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import {
  ANSWER_KEYS,
  changeMark,
  changeNote,
  countUselessCorrections,
  getFinalAnswers,
  getMarks,
} from '../../services/test-blank.js';
import { scoreTest } from '../../services/test-score.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { Calculator } from '../Calculator.jsx';
import { Modal } from '../Modal.jsx';
import { BackLink } from './BackLink.jsx';
import { ResultModal } from './ResultModal.jsx';
import { TestSheets } from './TestSheets.jsx';
import { Timer } from './Timer.jsx';

/**
 * The exam itself. `save` gets the changed session, and `onFinish` the one that is handed in. After
 * that the result is shown in a window above the test, and its button calls `onShowDetails`.
 */
export function TestRun({
  test,
  name,
  pages,
  correctAnswers,
  session,
  save,
  onFinish,
  onShowDetails,
  listAddress,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const booklet = useBooklet(pages);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const board = useBlackboard();
  const answerWindow = useAnswerWindow(booklet.page, board);
  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  // A test that was started before there were notes has none.
  const { startedAt, finishedAt, notes = {} } = session;
  const marks = getMarks(session);
  const endsAt = startedAt + TEST_TIME.DURATION;

  /** The drafts of an older test are among the marks now. */
  const merge = (changes) => ({ ...session, marks, drafts: undefined, ...changes });
  const update = (changes) => save(merge(changes));
  const finish = () => onFinish(merge({ finishedAt: Math.min(Date.now(), endsAt) }));
  const change = (place, value) => update({ marks: changeMark(marks, place, value) });
  const note = (key, value) => update({ notes: changeNote(notes, key, value) });

  const answers = getFinalAnswers(marks);
  const unansweredCount = ANSWER_KEYS.filter((key) => !(key in answers)).length;
  const uncopiedCount = Object.keys(notes).filter((key) => !(key in answers)).length;
  const uselessCount = countUselessCorrections(marks);

  return (
    <div className="tests-page test-run is-exam is-live-test" lang={TEST_LANGUAGE}>
      <title>{name}</title>
      <header className="run-bar">
        <div>
          <BackLink to={listAddress} />
          <h2>{getTestDetails(t, test)}</h2>
        </div>
        <Timer endsAt={endsAt} stoppedAt={finishedAt} onEnd={finish} hasIcon hasLine />
        <div>
          <div className="shtemaran-tools">
            <BlackboardButton board={board} />
            <Calculator />
          </div>
          <button type="button" className="button is-primary" onClick={() => setIsSubmitting(true)}>
            {t('tests.submit')}
          </button>
        </div>
      </header>
      <TestSheets
        pages={pages}
        booklet={booklet}
        answerWindow={answerWindow}
        marks={marks}
        answers={answers}
        notes={notes}
        onMark={change}
        onNote={note}
        onCloseBlackboard={board.close}
        blackboard={
          board.isOpen && (
            <Blackboard
              board={board}
              page={booklet.page}
              allowedTools={TEST_TOOLS}
              drawingKey={`${test.id}-${startedAt}`}
            >
              <Timer endsAt={endsAt} stoppedAt={finishedAt} />
            </Blackboard>
          )
        }
      />
      {finishedAt && (
        <ResultModal
          title={getTestDetails(t, test)}
          score={scoreTest(answers, correctAnswers)}
          spent={finishedAt - startedAt}
          onShowDetails={onShowDetails}
          onLeave={() => navigate(listAddress)}
        />
      )}
      {isSubmitting && !finishedAt && (
        <Modal
          title={t('tests.submitTitle')}
          submitText={t('tests.submit')}
          hasCancel
          onSubmit={finish}
          onClose={() => setIsSubmitting(false)}
        >
          {unansweredCount > 0 && <p>{t('tests.unanswered', { count: unansweredCount })}</p>}
          {uncopiedCount > 0 && (
            <p className="notice is-error">{t('tests.uncopied', { count: uncopiedCount })}</p>
          )}
          {uselessCount > 0 && (
            <p className="notice is-error">{t('tests.useless', { count: uselessCount })}</p>
          )}
          <p>{t('tests.submitNote')}</p>
        </Modal>
      )}
    </div>
  );
}

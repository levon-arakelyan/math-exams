import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_LANGUAGE, TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import {
  ANSWER_KEYS,
  changeMark,
  changeNote,
  countUselessCorrections,
  getFinalAnswers,
  getMarks,
} from '../../services/test-blank.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { Calculator } from '../Calculator.jsx';
import { Modal } from '../Modal.jsx';
import { NoteField } from './NoteField.jsx';
import { TestSheets } from './TestSheets.jsx';
import { Timer } from './Timer.jsx';

/** The exam itself. `save` gets the changed session. */
export function TestRun({ test, name, pages, session, save }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const board = useBlackboard();
  // A test that was started before there were notes has none.
  const { startedAt, notes = {} } = session;
  const marks = getMarks(session);
  const endsAt = startedAt + TEST_TIME.DURATION;

  /** The drafts of an older test are among the marks now. */
  const update = (changes) => save({ ...session, marks, drafts: undefined, ...changes });
  const finish = () => update({ finishedAt: Math.min(Date.now(), endsAt) });
  const change = (place, value) => update({ marks: changeMark(marks, place, value) });
  const note = (key, value) => update({ notes: changeNote(notes, key, value) });

  const answers = getFinalAnswers(marks);
  const unansweredCount = ANSWER_KEYS.filter((key) => !(key in answers)).length;
  const uncopiedCount = Object.keys(notes).filter((key) => !(key in answers)).length;
  const uselessCount = countUselessCorrections(marks);

  return (
    <main className="layout is-test is-running" lang={TEST_LANGUAGE}>
      <title>{name}</title>
      <div className="test-bar">
        <h2>{name}</h2>
        <Timer endsAt={endsAt} onEnd={finish} />
        <BlackboardButton board={board} />
        <Calculator />
        <button type="button" className="button is-primary" onClick={() => setIsSubmitting(true)}>
          {t('tests.submit')}
        </button>
      </div>
      <TestSheets
        pages={pages}
        pageIndex={pageIndex}
        onOpenPage={setPageIndex}
        marks={marks}
        onChange={change}
        renderAnswer={(question) => (
          <NoteField question={question} notes={notes} onChange={note} />
        )}
        blackboard={
          board.isOpen && (
            <Blackboard
              board={board}
              page={pages[pageIndex]}
              allowedTools={TEST_TOOLS}
              drawingKey={`${test.id}-${startedAt}`}
            >
              <Timer endsAt={endsAt} />
            </Blackboard>
          )
        }
      />
      {isSubmitting && (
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
    </main>
  );
}

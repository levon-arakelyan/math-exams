import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_LANGUAGE, TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import {
  ANSWER_KEYS,
  changeMark,
  changeNote,
  confirmDrafts,
  countUselessCorrections,
  getFinalAnswers,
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
  // A test that was started before these were saved has none.
  const { startedAt, marks, drafts = {}, notes = {} } = session;
  const endsAt = startedAt + TEST_TIME.DURATION;

  /** What the blank will be if it is handed in now */
  const final = confirmDrafts({ marks, drafts });
  const finish = () => save({ ...session, ...final, finishedAt: Math.min(Date.now(), endsAt) });
  const change = (place, value, isDone) =>
    save({ ...session, ...changeMark({ marks, drafts }, place, value, isDone) });
  const note = (key, value) => save({ ...session, notes: changeNote(notes, key, value) });

  // A number that was being typed when the page was closed is done too.
  const confirm = useEffectEvent(() => {
    if (Object.keys(drafts).length > 0) save({ ...session, ...final });
  });
  useEffect(() => confirm(), []);

  const answers = getFinalAnswers(final.marks);
  const unansweredCount = ANSWER_KEYS.filter((key) => !(key in answers)).length;
  const uncopiedCount = Object.keys(notes).filter((key) => !(key in answers)).length;
  const uselessCount = countUselessCorrections(final.marks);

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
        drafts={drafts}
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

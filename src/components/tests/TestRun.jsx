import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_LANGUAGE, TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { ANSWER_KEYS, changeDraft, confirmDrafts } from '../../services/test-blank.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { Calculator } from '../Calculator.jsx';
import { Modal } from '../Modal.jsx';
import { TestSheets } from './TestSheets.jsx';
import { Timer } from './Timer.jsx';

/** The exam itself. `save` gets the changed session. */
export function TestRun({ test, name, pages, session, save }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  // A test that was started before drafts were saved has none.
  const { startedAt, marks, drafts = {} } = session;
  const endsAt = startedAt + TEST_TIME.DURATION;

  /** What the blank will be if it is handed in now */
  const final = confirmDrafts({ marks, drafts });
  const finish = () => save({ ...session, ...final, finishedAt: Math.min(Date.now(), endsAt) });
  const change = (key, mark) => save({ ...session, ...changeDraft({ marks, drafts }, key, mark) });

  const unansweredCount = ANSWER_KEYS.filter((key) => !(key in final.marks)).length;
  const unfinishedCount = Object.keys(final.drafts).length;

  return (
    <main className="layout is-test is-running" lang={TEST_LANGUAGE}>
      <title>{name}</title>
      <div className="test-bar">
        <h2>{name}</h2>
        <Timer endsAt={endsAt} onEnd={finish} />
        <Blackboard
          page={pages[pageIndex]}
          allowedTools={TEST_TOOLS}
          drawingKey={`${test.id}-${startedAt}`}
        >
          <Timer endsAt={endsAt} />
        </Blackboard>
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
          {unfinishedCount > 0 && (
            <p className="notice is-error">{t('tests.unfinished', { count: unfinishedCount })}</p>
          )}
          <p>{t('tests.submitNote')}</p>
        </Modal>
      )}
    </main>
  );
}

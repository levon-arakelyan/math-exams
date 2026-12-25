import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_LANGUAGE, TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useDrafts } from '../../hooks/useDrafts.js';
import { ANSWER_KEYS, isMarkValid } from '../../services/test-blank.js';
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
  const drafting = useDrafts();
  const { startedAt, marks } = session;
  const endsAt = startedAt + TEST_TIME.DURATION;

  const finish = () => save({ ...session, finishedAt: Math.min(Date.now(), endsAt) });

  const confirm = () => {
    const { drafts, activeKey, remove } = drafting;
    if (!isMarkValid(activeKey, drafts[activeKey], marks)) return;
    save({ ...session, marks: { ...marks, [activeKey]: drafts[activeKey] } });
    remove(activeKey);
  };

  const unansweredCount = ANSWER_KEYS.filter((key) => !(key in marks)).length;
  const draftCount = Object.keys(drafting.drafts).length;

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
        drafting={drafting}
        onConfirm={confirm}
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
          {draftCount > 0 && (
            <p className="notice is-error">{t('tests.unconfirmed', { count: draftCount })}</p>
          )}
          <p>{t('tests.submitNote')}</p>
        </Modal>
      )}
    </main>
  );
}

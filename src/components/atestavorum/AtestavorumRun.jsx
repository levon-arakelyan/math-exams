import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ATESTAVORUM, getSessionId } from '../../config/atestavorum.js';
import { TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import { changeAnswer } from '../../services/atestavorum.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { Calculator } from '../Calculator.jsx';
import { Modal } from '../Modal.jsx';
import { Timer } from '../tests/Timer.jsx';
import { AnswerField } from './AnswerField.jsx';
import { Paper } from './Paper.jsx';

/** The test itself. `save` gets the changed session. */
export function AtestavorumRun({ test, name, pages, session, save }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const board = useBlackboard();
  const { startedAt, answers } = session;
  const endsAt = startedAt + TEST_TIME.DURATION;

  const finish = () => save({ ...session, finishedAt: Math.min(Date.now(), endsAt) });
  const change = (number, answer) =>
    save({ ...session, answers: changeAnswer(answers, number, answer) });

  const getState = (number) => {
    const isAnswered = number in answers;
    return {
      className: isAnswered ? 'is-answered' : '',
      label: t(isAnswered ? 'atestavorum.answered' : 'status.unanswered'),
    };
  };
  const total = pages.reduce((sum, { questions }) => sum + questions.length, 0);
  const unansweredCount = total - Object.keys(answers).length;

  return (
    <main className="layout is-test is-running" lang={ATESTAVORUM.LANGUAGE}>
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
      <BoardSplit
        blackboard={
          board.isOpen && (
            <Blackboard
              board={board}
              page={pages[pageIndex]}
              allowedTools={TEST_TOOLS}
              drawingKey={`${getSessionId(test.id)}-${startedAt}`}
            >
              <Timer endsAt={endsAt} />
            </Blackboard>
          )
        }
      >
        <Paper
          pages={pages}
          index={pageIndex}
          getState={getState}
          onOpenPage={setPageIndex}
          renderAnswer={(question) => (
            <AnswerField
              question={question}
              answer={answers[question.number]}
              onChange={(answer) => change(question.number, answer)}
            />
          )}
        />
      </BoardSplit>
      {isSubmitting && (
        <Modal
          title={t('atestavorum.submitTitle')}
          submitText={t('tests.submit')}
          hasCancel
          onSubmit={finish}
          onClose={() => setIsSubmitting(false)}
        >
          {unansweredCount > 0 && (
            <p>{t('atestavorum.unansweredCount', { count: unansweredCount })}</p>
          )}
          <p>{t('atestavorum.submitNote')}</p>
        </Modal>
      )}
    </main>
  );
}

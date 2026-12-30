import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { ATESTAVORUM, getSessionId, PAPER_FILTERS, PAPER_STATUS } from '../../config/atestavorum.js';
import { TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import {
  changeAnswer,
  getTimeSpent,
  getMaxTime,
  scoreAtestavorum,
} from '../../services/atestavorum.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { Modal } from '../Modal.jsx';
import { ResultModal } from '../tests/ResultModal.jsx';
import { RunBar } from '../tests/RunBar.jsx';
import { Timer } from '../tests/Timer.jsx';
import { AnswerField } from './AnswerField.jsx';
import { AtestavorumScore } from './AtestavorumScore.jsx';
import { Paper } from './Paper.jsx';

/**
 * The test itself. `save` gets the changed session, and `onFinish` the one that is handed in. After
 * that the result is shown in a window above the test, and its button calls `onShowDetails`.
 */
export function AtestavorumRun({
  test,
  timing,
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
  const [pageIndex, setPageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const board = useBlackboard();
  const { startedAt, finishedAt, answers } = session;
  const timer = {
    endsAt: startedAt + timing.minutes * TEST_TIME.MINUTE,
    minutes: timing.minutes,
    overtime: timing.overtime,
    stoppedAt: finishedAt,
  };

  const finish = () =>
    onFinish({ ...session, finishedAt: Math.min(Date.now(), startedAt + getMaxTime(timing)) });
  const change = (number, answer) =>
    save({ ...session, answers: changeAnswer(answers, number, answer) });

  const getStatus = (number) =>
    number in answers ? PAPER_STATUS.ANSWERED : PAPER_STATUS.UNANSWERED;
  const unansweredCount = pages.length - Object.keys(answers).length;

  return (
    <div className="tests-page test-run is-paper is-live-test" lang={ATESTAVORUM.LANGUAGE}>
      <title>{name}</title>
      <RunBar
        title={name}
        listAddress={listAddress}
        timer={{ ...timer, onEnd: finish }}
        board={board}
        onSubmit={() => setIsSubmitting(true)}
      />
      <main className="run-desk">
        <BoardSplit
          onClose={board.close}
          blackboard={
            board.isOpen && (
              <Blackboard
                board={board}
                page={pages[pageIndex]}
                allowedTools={TEST_TOOLS}
                drawingKey={`${getSessionId(test.id)}-${startedAt}`}
              >
                <Timer {...timer} />
              </Blackboard>
            )
          }
        >
          <Paper
            pages={pages}
            index={pageIndex}
            getStatus={getStatus}
            filters={PAPER_FILTERS.RUN}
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
      </main>
      {finishedAt && (
        <ResultModal
          title={name}
          onShowDetails={onShowDetails}
          onLeave={() => navigate(listAddress)}
        >
          <AtestavorumScore
            score={scoreAtestavorum(pages, answers, correctAnswers)}
            spent={getTimeSpent(session, timing)}
            timing={timing}
          />
        </ResultModal>
      )}
      {isSubmitting && !finishedAt && (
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
    </div>
  );
}

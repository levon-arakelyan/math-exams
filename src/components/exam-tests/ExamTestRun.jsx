import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { PAPER_FILTERS, PAPER_STATUS } from '../../config/atestavorum.js';
import { EXAM_TESTS, getExamSessionId } from '../../config/exam-tests.js';
import { ICONS } from '../../config/icons.js';
import { TEST_TIME, TEST_TOOLS } from '../../config/tests.js';
import { useBlackboard } from '../../hooks/useBlackboard.js';
import {
  changeExamAnswer,
  getSessionModules,
  scoreExamTest,
  toggleCrossed,
  toggleMarked,
} from '../../services/exam-session.js';
import { Paper } from '../atestavorum/Paper.jsx';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { Modal } from '../Modal.jsx';
import { ResultModal } from '../tests/ResultModal.jsx';
import { RunBar } from '../tests/RunBar.jsx';
import { Timer } from '../tests/Timer.jsx';
import { ExamAnswer } from './ExamAnswer.jsx';
import { ExamScore } from './ExamScore.jsx';
import { ReferenceButton } from './ReferenceButton.jsx';
import { toPages } from './toPages.js';

/**
 * One module of a test. `save` gets the changed attempt, and `onFinish` is called when the module is
 * handed in. After the last one the result is shown in a window above it, and its button calls
 * `onShowDetails`.
 */
export function ExamTestRun({
  exam,
  test,
  testId,
  session,
  name,
  listAddress,
  save,
  onFinish,
  onShowDetails,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [pageIndex, setPageIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const board = useBlackboard();

  const number = session.modules.length;
  const { startedAt, finishedAt } = session.modules.at(-1);
  const { questions, minutes } = getSessionModules(test, session)[number - 1];
  const hasModules = test.modules.length > 1;
  const isLast = number === test.modules.length;
  const pages = toPages(questions);
  const timer = { endsAt: startedAt + minutes * TEST_TIME.MINUTE, minutes, stoppedAt: finishedAt };

  const isAnswered = ({ id }) => id in session.answers;
  const isMarked = ({ id }) => session.marked.includes(id);
  const unansweredCount = questions.filter((question) => !isAnswered(question)).length;
  const markedCount = questions.filter(isMarked).length;
  const title = hasModules ? t('examTests.moduleOf', { name, number }) : name;

  return (
    <div className="tests-page test-run is-paper is-live-test" lang={exam.language}>
      <title>{title}</title>
      <RunBar
        title={title}
        listAddress={listAddress}
        timer={{ ...timer, onEnd: onFinish }}
        board={board}
        submitText={isLast ? undefined : t('examTests.finishModule')}
        onSubmit={() => setIsSubmitting(true)}
      >
        {EXAM_TESTS[exam.id].hasReference && <ReferenceButton />}
      </RunBar>
      <main className="run-desk">
        <BoardSplit
          onClose={board.close}
          blackboard={
            board.isOpen && (
              <Blackboard
                board={board}
                page={pages[pageIndex]}
                allowedTools={TEST_TOOLS}
                drawingKey={`${getExamSessionId(exam.id, testId)}-${startedAt}`}
              >
                <Timer {...timer} />
              </Blackboard>
            )
          }
        >
          <Paper
            pages={pages}
            index={pageIndex}
            getStatus={(one) =>
              isAnswered(questions[one - 1]) ? PAPER_STATUS.ANSWERED : PAPER_STATUS.UNANSWERED
            }
            isMarked={(one) => isMarked(questions[one - 1])}
            filters={PAPER_FILTERS.RUN}
            onOpenPage={setPageIndex}
            renderHead={(question) => (
              <button
                type="button"
                className="mark-button"
                aria-pressed={isMarked(question)}
                onClick={() => save(toggleMarked(session, question.id))}
              >
                <FontAwesomeIcon icon={ICONS.MARK} />
                {t('examTests.mark')}
              </button>
            )}
            renderAnswer={(question) => (
              <ExamAnswer
                question={question}
                answer={session.answers[question.id]}
                crossed={session.crossed[question.id]}
                onChange={(answer) => save(changeExamAnswer(session, question.id, answer))}
                onCross={(letter) => save(toggleCrossed(session, question.id, letter))}
              />
            )}
          />
        </BoardSplit>
      </main>
      {session.finishedAt && (
        <ResultModal
          title={name}
          onShowDetails={onShowDetails}
          onLeave={() => navigate(listAddress)}
        >
          <ExamScore score={scoreExamTest(exam, test, session)} isEasier={session.isEasier} />
        </ResultModal>
      )}
      {isSubmitting && !finishedAt && (
        <Modal
          title={t(isLast ? 'examTests.submitTitle' : 'examTests.finishTitle', { number })}
          submitText={isLast ? t('tests.submit') : t('examTests.finishModule')}
          hasCancel
          onSubmit={onFinish}
          onClose={() => setIsSubmitting(false)}
        >
          {unansweredCount > 0 && (
            <p>{t('examTests.unansweredCount', { count: unansweredCount })}</p>
          )}
          {markedCount > 0 && <p>{t('examTests.markedCount', { count: markedCount })}</p>}
          <p>{t('examTests.submitNote')}</p>
        </Modal>
      )}
    </div>
  );
}

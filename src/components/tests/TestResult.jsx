import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { FILTER_STATUSES, RESULT_FILTERS, TEST_VIEW } from '../../config/tests.js';
import { useAnswerSide } from '../../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../../hooks/useAnswerWindow.js';
import { useBooklet } from '../../hooks/useBooklet.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { getFinalAnswers, getMarks } from '../../services/test-blank.js';
import { getQuestionStatus, scoreTest } from '../../services/test-score.js';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';
import { QuestionResult } from './QuestionResult.jsx';
import { RestartModal } from './RestartModal.jsx';
import { TestHead } from './TestHead.jsx';
import { TestScore } from './TestScore.jsx';
import { Verdict } from './Verdict.jsx';
import { ViewSwitch } from './ViewSwitch.jsx';

/** The points, the questions with the given and the correct answers, and the blank as it was handed in. */
export function TestResult({ test, pages, answers, session, listAddress, onRestart }) {
  const { t } = useTranslation();
  const booklet = useBooklet(pages);
  const { page, view, setView, openQuestion } = booklet;
  const answerWindow = useAnswerWindow(page);
  const answerSide = useAnswerSide(answerWindow, 'booklet');
  const [filter, setFilter] = useState(RESULT_FILTERS.ALL);
  const [isRestarting, setIsRestarting] = useState(false);
  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const marks = getMarks(session);
  const given = getFinalAnswers(marks);
  const score = scoreTest(given, answers);
  const spent = session.finishedAt - session.startedAt;

  const allNumbers = pages.flatMap(({ questions }) => questions.map(({ number }) => number));
  const getStatus = (number) => getQuestionStatus(number, given, answers);
  const findNumbers = (id) =>
    allNumbers.filter((number) => FILTER_STATUSES[id].includes(getStatus(number)));
  const isOpen = (number) => page.questions.some((question) => question.number === number);

  const chooseFilter = (id) => {
    const found = findNumbers(id);
    setFilter(id);
    if (!found.some(isOpen)) openQuestion(found[0]);
  };
  /** From the blank, any question can be opened. */
  const openFromBlank = (number) => {
    if (!findNumbers(filter).includes(number)) setFilter(RESULT_FILTERS.ALL);
    openQuestion(number);
  };

  return (
    <>
      <div className="test-summary">
        <TestHead
          title={getTestDetails(t, test)}
          backTo={listAddress}
          note={<Verdict isPassed={score.isPassed} />}
        >
          <button
            type="button"
            className="button test-restart"
            aria-label={t('tests.restart')}
            title={t('tests.restart')}
            onClick={() => setIsRestarting(true)}
          >
            <FontAwesomeIcon icon={ICONS.RESTART} />
            <span className="long-text">{t('tests.restart')}</span>
          </button>
        </TestHead>
        <TestScore score={score} spent={spent} />
      </div>
      <div className="run-card test-review">
        <div className="test-review-bar">
          <ViewSwitch
            label={t('tests.views')}
            views={[
              { id: TEST_VIEW.BOOKLET, name: t('tests.questions') },
              { id: TEST_VIEW.BLANK, name: t('tests.blankShort') },
            ]}
            value={view}
            onChange={setView}
          />
          {view === TEST_VIEW.BOOKLET && (
            <div className="result-filters" role="group" aria-label={t('tests.filters.label')}>
              {Object.values(RESULT_FILTERS).map((id) => {
                const { length } = findNumbers(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={id === filter}
                    disabled={length === 0}
                    onClick={() => chooseFilter(id)}
                  >
                    {t(`tests.filters.${id}`)} <b>{length}</b>
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {view === TEST_VIEW.BOOKLET ? (
          <BoardSplit otherSide={answerSide}>
            <Booklet
              pages={pages}
              booklet={booklet}
              answerWindow={answerWindow}
              numbers={findNumbers(filter)}
              getStatus={getStatus}
              getStatusName={(status) => t(`status.${status}`)}
              renderAnswer={(question) => (
                <QuestionResult question={question} given={given} answers={answers} />
              )}
            />
          </BoardSplit>
        ) : (
          <AnswerBlank marks={marks} onOpen={openFromBlank} />
        )}
      </div>
      {isRestarting && (
        <RestartModal onRestart={onRestart} onClose={() => setIsRestarting(false)} />
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FILTER_STATUSES, RESULT_FILTERS, TEST_VIEW } from '../../config/tests.js';
import { useAnswerSide } from '../../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../../hooks/useAnswerWindow.js';
import { useBooklet } from '../../hooks/useBooklet.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { getTestMinutes } from '../../services/created-tests.js';
import { getFinalAnswers, getMarks } from '../../services/test-blank.js';
import { getQuestionStatus, scoreTest } from '../../services/test-score.js';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';
import { QuestionResult } from './QuestionResult.jsx';
import { RestartButton } from './RestartButton.jsx';
import { TestHead } from './TestHead.jsx';
import { TestScore } from './TestScore.jsx';
import { Verdict } from './Verdict.jsx';
import { ViewSwitch } from './ViewSwitch.jsx';

/** The points, the questions with the given and the correct answers, and the blank as it was handed in. */
export function TestResult({ test, pages, blank, answers, session, listAddress, onRestart }) {
  const { t } = useTranslation();
  const booklet = useBooklet(pages);
  const { page, view, setView, openQuestion } = booklet;
  const answerWindow = useAnswerWindow(page);
  const answerSide = useAnswerSide(answerWindow, 'booklet');
  const [filter, setFilter] = useState(RESULT_FILTERS.ALL);
  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const marks = getMarks(session);
  const given = getFinalAnswers(blank, marks);
  const score = scoreTest(blank, given, answers);
  const spent = session.finishedAt - session.startedAt;

  const allNumbers = pages.flatMap(({ questions }) => questions.map(({ number }) => number));
  const getStatus = (number) => getQuestionStatus(blank, number, given, answers);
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
          <RestartButton onRestart={onRestart} />
        </TestHead>
        <TestScore score={score} spent={spent} minutes={getTestMinutes(test)} />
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
          <AnswerBlank blank={blank} marks={marks} onOpen={openFromBlank} />
        )}
      </div>
    </>
  );
}

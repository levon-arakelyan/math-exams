import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PAPER_FILTERS } from '../../config/atestavorum.js';
import { STATUS } from '../../config/constants.js';
import { getExamStatus, scoreExamTest } from '../../services/exam-session.js';
import { Paper } from '../atestavorum/Paper.jsx';
import { CorrectAnswer } from '../CorrectAnswer.jsx';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { Explanation } from '../Explanation.jsx';
import { RestartButton } from '../tests/RestartButton.jsx';
import { TestHead } from '../tests/TestHead.jsx';
import { TestsFrame } from '../tests/TestsFrame.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';
import { ExamAnswer } from './ExamAnswer.jsx';
import { ExamScore } from './ExamScore.jsx';
import { toPages } from './toPages.js';

/** The points, and the questions of each module with the given and the correct answers */
export function ExamTestResult({ exam, test, session, name, listAddress, onRestart }) {
  const { t } = useTranslation();
  const [moduleIndex, setModuleIndex] = useState(0);
  const score = scoreExamTest(exam, test, session);
  const { modules } = score;
  // The test before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <TestsFrame title={name} back={{ to: listAddress }} language={exam.language}>
      <div className="test-summary">
        <TestHead title={name} backTo={listAddress}>
          <RestartButton onRestart={onRestart} />
        </TestHead>
        <ExamScore score={score} isEasier={session.isEasier} />
      </div>
      <div className="run-card test-review paper-review">
        {modules.length > 1 && (
          <div className="test-review-bar">
            <ViewSwitch
              label={t('examTests.modules')}
              views={modules.map(({ id, points, max }) => ({
                id,
                name: (
                  <>
                    {t('examTests.module', { number: id + 1 })}{' '}
                    <small>{t('tests.points', { points, max })}</small>
                  </>
                ),
              }))}
              value={moduleIndex}
              onChange={setModuleIndex}
            />
          </div>
        )}
        <ModuleReview
          key={moduleIndex}
          questions={modules[moduleIndex].questions}
          session={session}
        />
      </div>
    </TestsFrame>
  );
}

function ModuleReview({ questions, session }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  return (
    <Paper
      pages={toPages(questions)}
      index={pageIndex}
      getStatus={(number) => getExamStatus(questions[number - 1], session)}
      isMarked={(number) => session.marked.includes(questions[number - 1].id)}
      filters={PAPER_FILTERS.RESULT}
      isFinished
      onOpenPage={setPageIndex}
      renderHead={({ difficulty }) => <DifficultyMeter difficultyId={difficulty} />}
      renderAnswer={(question) => {
        const status = getExamStatus(question, session);
        return (
          <>
            <ExamAnswer question={question} answer={session.answers[question.id]} status={status} />
            {status !== STATUS.CORRECT && (
              <p>
                {t('practice.correctAnswerIs')}{' '}
                <strong>
                  <CorrectAnswer question={question} separator={` ${t('tests.or')} `} />
                </strong>
              </p>
            )}
            <section className="paper-explanation">
              <h3>{t('practice.explanation')}</h3>
              <Explanation question={question} />
            </section>
          </>
        );
      }}
    />
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PAPER_FILTERS } from '../../config/atestavorum.js';
import { getStatus, getTimeSpent, scoreAtestavorum } from '../../services/atestavorum.js';
import { Explanation } from '../Explanation.jsx';
import { formatAnswer } from '../tests/formatAnswer.js';
import { RestartButton } from '../tests/RestartButton.jsx';
import { TestHead } from '../tests/TestHead.jsx';
import { TestsFrame } from '../tests/TestsFrame.jsx';
import { Verdict } from '../tests/Verdict.jsx';
import { AnswerField } from './AnswerField.jsx';
import { AtestavorumScore } from './AtestavorumScore.jsx';
import { Paper } from './Paper.jsx';

/** The points, and the questions with the given and the correct answers. */
export function AtestavorumResult({
  timing,
  name,
  pages,
  correctAnswers,
  session,
  listAddress,
  onRestart,
}) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const { answers: given } = session;
  const score = scoreAtestavorum(pages, given, correctAnswers);
  // The test before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <TestsFrame title={name} back={{ to: listAddress }}>
      <div className="test-summary">
        <TestHead title={name} backTo={listAddress} note={<Verdict isPassed={score.isPassed} />}>
          <RestartButton onRestart={onRestart} />
        </TestHead>
        <AtestavorumScore score={score} spent={getTimeSpent(session, timing)} timing={timing} />
      </div>
      <div className="run-card test-review paper-review">
        <Paper
          pages={pages}
          index={pageIndex}
          getStatus={(number) => getStatus(given[number], correctAnswers[number])}
          filters={PAPER_FILTERS.RESULT}
          isFinished
          onOpenPage={setPageIndex}
          renderAnswer={(question) => {
            const answer = given[question.number];
            const correct = correctAnswers[question.number];
            return (
              <>
                <AnswerField question={question} answer={answer} correct={correct} />
                <dl className="paper-comparison">
                  <div>
                    <dt>{t('atestavorum.yourAnswer')}</dt>
                    <dd>{formatAnswer(t, answer)}</dd>
                  </div>
                  <div>
                    <dt>{t('atestavorum.correctAnswer')}</dt>
                    <dd>{formatAnswer(t, correct)}</dd>
                  </div>
                </dl>
                {/* Only the questions of the bank have one. */}
                {question.explanation && (
                  <section className="paper-explanation">
                    <h3>{t('atestavorum.explanation')}</h3>
                    <Explanation question={question} />
                  </section>
                )}
              </>
            );
          }}
        />
      </div>
    </TestsFrame>
  );
}

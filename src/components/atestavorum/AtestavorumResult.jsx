import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ATESTAVORUM, PAPER_FILTERS } from '../../config/atestavorum.js';
import { TEST_TIME } from '../../config/tests.js';
import { getStatus, getTimeSpent, MAX_TIME, scoreAtestavorum } from '../../services/atestavorum.js';
import { BackLink } from '../tests/BackLink.jsx';
import { formatAnswer } from '../tests/formatAnswer.js';
import { RestartButton } from '../tests/RestartButton.jsx';
import { AnswerField } from './AnswerField.jsx';
import { Paper } from './Paper.jsx';

/** The points, and the questions with the given and the correct answers. */
export function AtestavorumResult({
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
  const spent = getTimeSpent(session);

  return (
    <div className="tests-page test-run is-paper is-result" lang={ATESTAVORUM.LANGUAGE}>
      <title>{name}</title>
      <header className="run-bar">
        <div>
          <BackLink to={listAddress} />
          <h2>{name}</h2>
        </div>
        <p className="hint paper-time">
          {spent >= MAX_TIME
            ? t('atestavorum.timeOver')
            : t('tests.timeSpent', { minutes: Math.ceil(spent / TEST_TIME.MINUTE) })}
        </p>
        <div>
          <RestartButton onRestart={onRestart} />
        </div>
      </header>
      <main className="run-desk">
        <Paper
          pages={pages}
          index={pageIndex}
          getStatus={(number) => getStatus(given[number], correctAnswers[number])}
          filters={PAPER_FILTERS.RESULT}
          score={scoreAtestavorum(given, correctAnswers)}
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
              </>
            );
          }}
        />
      </main>
    </div>
  );
}

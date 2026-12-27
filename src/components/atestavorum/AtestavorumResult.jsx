import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ATESTAVORUM, PAPER_FILTERS } from '../../config/atestavorum.js';
import { ICONS } from '../../config/icons.js';
import { TEST_TIME } from '../../config/tests.js';
import { getStatus, getTimeSpent, scoreAtestavorum } from '../../services/atestavorum.js';
import { formatAnswer } from '../tests/formatAnswer.js';
import { RestartModal } from '../tests/RestartModal.jsx';
import { AnswerField } from './AnswerField.jsx';
import { Paper } from './Paper.jsx';

/** The points, and the questions with the given and the correct answers. */
export function AtestavorumResult({ name, pages, answers, session, listAddress, onRestart }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isRestarting, setIsRestarting] = useState(false);
  const { answers: given } = session;
  const spent = getTimeSpent(session);

  return (
    <main className="layout is-test is-running" lang={ATESTAVORUM.LANGUAGE}>
      <title>{name}</title>
      <div className="test-bar">
        <Link
          className="button is-icon paper-back"
          to={listAddress}
          aria-label={t('tests.back')}
          title={t('tests.back')}
        >
          <FontAwesomeIcon icon={ICONS.STEP_BACK} />
        </Link>
        <h2>{name}</h2>
        <p className="hint paper-time">
          {spent >= TEST_TIME.DURATION
            ? t('atestavorum.timeOver')
            : t('tests.timeSpent', { minutes: Math.ceil(spent / TEST_TIME.MINUTE) })}
        </p>
        <button type="button" className="button" onClick={() => setIsRestarting(true)}>
          {t('tests.restart')}
        </button>
      </div>
      <Paper
        pages={pages}
        index={pageIndex}
        getStatus={(number) => getStatus(given[number], answers[number])}
        filters={PAPER_FILTERS.RESULT}
        score={scoreAtestavorum(given, answers)}
        onOpenPage={setPageIndex}
        renderAnswer={(question) => {
          const answer = given[question.number];
          const correct = answers[question.number];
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
      {isRestarting && (
        <RestartModal onRestart={onRestart} onClose={() => setIsRestarting(false)} />
      )}
    </main>
  );
}

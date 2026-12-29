import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { DownloadTest } from '../components/tests/DownloadTest.jsx';
import { formatScaled } from '../components/tests/formatScaled.js';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { Timer } from '../components/tests/Timer.jsx';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { TEST_LANGUAGE, TEST_TIME, TEST_YEARS, TESTS } from '../config/tests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getFinalAnswers } from '../services/test-blank.js';
import { scoreTest } from '../services/test-score.js';
import { testLoader } from '../storage/bank.js';

/** All real tests, by the year and the month of the exam. */
export function TestsPage() {
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      <Tests />
    </LanguageScope>
  );
}

function Tests() {
  const { t } = useTranslation();
  return (
    <TestsFrame title={t('tests.title')}>
      <TestHead title={t('tests.title')} hint={t('tests.listHint')} />
      <section className="test-bank">
        <header>
          <h3>{t('tests.listTitle')}</h3>
          <span className="filled-count">{t('tests.count', { count: TESTS.length })}</span>
        </header>
        <div className="test-years">
          {TEST_YEARS.map((item) => (
            <Year key={item.year} {...item} />
          ))}
        </div>
      </section>
    </TestsFrame>
  );
}

/** A year with several exams takes the whole width, with its months next to each other. */
function Year({ year, dates }) {
  const { t } = useTranslation();
  return (
    <section className={dates.length > 1 ? 'test-year is-wide' : 'test-year'}>
      <h4>{t('tests.date', { year })}</h4>
      <div className="test-months">
        {dates.map(({ id, month, tests }) => (
          <div key={id}>
            {month && <h5>{t(`tests.months.${month}`)}</h5>}
            <ul>
              {tests.map((test) => (
                <TestLink key={test.id} test={test} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function TestLink({ test }) {
  const { t } = useTranslation();
  const { session } = useTestSession(test.id);
  return (
    <li>
      <Link to={generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: test.id })}>
        <strong>{t('tests.variant', test)}</strong>
        {session === null && <span>{t('tests.state.new')}</span>}
        {session && <SessionState test={test} session={session} />}
      </Link>
      <DownloadTest test={test} />
    </li>
  );
}

/** The time that is left, and then the points, which are known when the correct answers are loaded. */
function SessionState({ test, session: { startedAt, finishedAt, marks } }) {
  const { t } = useTranslation();
  const { data } = useLoaded(testLoader, test.id);
  const endsAt = startedAt + TEST_TIME.DURATION;
  const [isOver, setIsOver] = useState(() => Boolean(finishedAt) || Date.now() >= endsAt);
  if (!isOver) return <Timer endsAt={endsAt} onEnd={() => setIsOver(true)} hasIcon />;
  if (!data) return null;

  const { scaled, scaledMax, isPassed } = scoreTest(getFinalAnswers(marks), data.answers);
  return (
    <span className={isPassed ? 'is-finished' : 'is-finished is-failed'}>
      {t('tests.state.finished', { points: formatScaled(scaled), max: scaledMax })}
    </span>
  );
}

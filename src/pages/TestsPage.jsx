import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { TEST_LANGUAGE, TEST_TIME, TEST_YEARS, TESTS } from '../config/tests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { getTestName } from '../i18n/getTestName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getFinalAnswers } from '../services/test-blank.js';
import { scoreTest } from '../services/test-score.js';
import { testLoader } from '../storage/bank.js';

/** The list of all real tests. */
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
    <main className="layout is-test" lang={TEST_LANGUAGE}>
      <title>{t('tests.title')}</title>
      <div className="test-list-head">
        <h2>{t('tests.title')}</h2>
        <p className="hint">{t('tests.listHint')}</p>
      </div>
      {TEST_YEARS.map((year) => (
        <section key={year} className="test-year">
          <h3>{year}</h3>
          <ul className="test-list">
            {TESTS.filter((test) => test.year === year).map((test) => (
              <TestLink key={test.id} test={test} />
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

function TestLink({ test }) {
  const { t } = useTranslation();
  const { session } = useTestSession(test.id);
  return (
    <li>
      <Link
        className="test-link"
        to={generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: test.id })}
      >
        <strong>{getTestName(t, test)}</strong>
        <span className="hint">
          {session === null && t('tests.state.new')}
          {session && <SessionState test={test} session={session} />}
        </span>
      </Link>
    </li>
  );
}

/** The points are known only when the correct answers are loaded. */
function SessionState({ test, session: { startedAt, finishedAt, marks } }) {
  const { t } = useTranslation();
  const { data } = useLoaded(testLoader, test.id);
  const isOver = finishedAt || Date.now() >= startedAt + TEST_TIME.DURATION;
  if (!isOver) return t('tests.state.running');
  return data && t('tests.state.finished', scoreTest(getFinalAnswers(marks), data.answers));
}

import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ATESTAVORUM, ATESTAVORUM_TESTS, getSessionId } from '../config/atestavorum.js';
import { ROUTES } from '../config/routes.js';
import { TEST_TIME } from '../config/tests.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { scoreAtestavorum } from '../services/atestavorum.js';
import { atestavorumLoader } from '../storage/bank.js';

/** The list of the tests for the qualification of teachers. */
export function AtestavorumPage() {
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <Tests />
    </LanguageScope>
  );
}

function Tests() {
  const { t } = useTranslation();
  return (
    <main className="layout is-test" lang={ATESTAVORUM.LANGUAGE}>
      <title>{t('atestavorum.title')}</title>
      <div className="test-list-head">
        <h2>{t('atestavorum.title')}</h2>
        <p className="hint">{t('atestavorum.listHint')}</p>
      </div>
      <ul className="test-list">
        {ATESTAVORUM_TESTS.map((test) => (
          <TestLink key={test.id} test={test} />
        ))}
      </ul>
    </main>
  );
}

function TestLink({ test }) {
  const { t } = useTranslation();
  const { session } = useTestSession(getSessionId(test.id));
  return (
    <li>
      <Link
        className="test-link"
        to={generatePath(ROUTES.ATESTAVORUM_TEST, { testId: test.id })}
      >
        <strong>{t('atestavorum.name', test)}</strong>
        <span className="hint">
          {session === null && t('tests.state.new')}
          {session && <SessionState test={test} session={session} />}
        </span>
      </Link>
    </li>
  );
}

/** The points are known only when the correct answers are loaded. */
function SessionState({ test, session: { startedAt, finishedAt, answers } }) {
  const { t } = useTranslation();
  const { data } = useLoaded(atestavorumLoader, test.id);
  const isOver = finishedAt || Date.now() >= startedAt + TEST_TIME.DURATION;
  if (!isOver) return t('tests.state.running');
  return data && t('atestavorum.points', scoreAtestavorum(answers, data.answers));
}

import { useTranslation } from 'react-i18next';
import { generatePath, Link, useNavigate } from 'react-router';
import { ResultCard } from '../components/atestavorum/ResultCard.jsx';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  ATESTAVORUM_TESTS,
  getSessionId,
} from '../config/atestavorum.js';
import { ROUTES } from '../config/routes.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createSession, isOver } from '../services/atestavorum.js';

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
          <Test key={test.id} test={test} />
        ))}
      </ul>
    </main>
  );
}

/** A link, or the result if the test is over. */
function Test({ test }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { session, save } = useTestSession(getSessionId(test.id));
  const address = generatePath(ROUTES.TEST, { examId: ATESTAVORUM_ID, testId: test.id });

  if (session && isOver(session)) {
    const restart = async () => {
      await save(createSession());
      navigate(address);
    };
    return (
      <li>
        <ResultCard test={test} session={session} address={address} onRestart={restart} />
      </li>
    );
  }
  return (
    <li>
      <Link className="test-link" to={address}>
        <strong>{t('atestavorum.name', test)}</strong>
        <span className="hint">
          {session === null && t('tests.state.new')}
          {session && t('tests.state.running')}
        </span>
      </Link>
    </li>
  );
}

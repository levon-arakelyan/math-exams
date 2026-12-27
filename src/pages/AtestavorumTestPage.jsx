import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, Navigate, useParams } from 'react-router';
import { AtestavorumResult } from '../components/atestavorum/AtestavorumResult.jsx';
import { AtestavorumRun } from '../components/atestavorum/AtestavorumRun.jsx';
import { AtestavorumStart } from '../components/atestavorum/AtestavorumStart.jsx';
import { Notice } from '../components/Notice.jsx';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  findAtestavorumTest,
  getSessionId,
} from '../config/atestavorum.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createSession, splitPages } from '../services/atestavorum.js';
import { atestavorumLoader } from '../storage/bank.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: ATESTAVORUM_ID });

export function AtestavorumTestPage() {
  const test = findAtestavorumTest(useParams().testId);
  if (!test) return <Navigate to={TESTS_ADDRESS} replace />;
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <Test key={test.id} test={test} />
    </LanguageScope>
  );
}

/** The rules, then the test, then its result. */
function Test({ test }) {
  const { t } = useTranslation();
  const { data, error } = useLoaded(atestavorumLoader, test.id);
  const { session, save } = useTestSession(getSessionId(test.id));
  const name = t('atestavorum.name', test);
  const start = () => save(createSession());

  const isReady = data && session !== undefined;
  if (isReady && session) {
    const pages = splitPages(data.pages);
    if (!session.finishedAt) {
      return <AtestavorumRun test={test} name={name} pages={pages} session={session} save={save} />;
    }
    return (
      <AtestavorumResult
        name={name}
        pages={pages}
        answers={data.answers}
        session={session}
        listAddress={TESTS_ADDRESS}
        onRestart={start}
      />
    );
  }
  return (
    <main className="layout is-test" lang={ATESTAVORUM.LANGUAGE}>
      <title>{name}</title>
      <Link className="text-link" to={TESTS_ADDRESS}>
        <FontAwesomeIcon icon={ICONS.PREVIOUS} />
        {t('tests.back')}
      </Link>
      {!isReady && (
        <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
      )}
      {isReady && <AtestavorumStart name={name} onStart={start} />}
    </main>
  );
}

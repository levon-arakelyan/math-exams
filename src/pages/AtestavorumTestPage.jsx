import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { Link, Navigate, useParams } from 'react-router';
import { AtestavorumResult } from '../components/atestavorum/AtestavorumResult.jsx';
import { AtestavorumRun } from '../components/atestavorum/AtestavorumRun.jsx';
import { AtestavorumStart } from '../components/atestavorum/AtestavorumStart.jsx';
import { Notice } from '../components/Notice.jsx';
import { ATESTAVORUM, findAtestavorumTest, getSessionId } from '../config/atestavorum.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useTestSession } from '../hooks/useTestSession.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { atestavorumLoader } from '../storage/bank.js';

export function AtestavorumTestPage() {
  const test = findAtestavorumTest(useParams().testId);
  if (!test) return <Navigate to={ROUTES.ATESTAVORUM} replace />;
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
  const start = () => save({ startedAt: Date.now(), finishedAt: null, answers: {} });

  const isReady = data && session !== undefined;
  if (isReady && session && !session.finishedAt) {
    return (
      <AtestavorumRun test={test} name={name} pages={data.pages} session={session} save={save} />
    );
  }
  return (
    <main className="layout is-test" lang={ATESTAVORUM.LANGUAGE}>
      <title>{name}</title>
      <Link className="text-link" to={ROUTES.ATESTAVORUM}>
        <FontAwesomeIcon icon={ICONS.PREVIOUS} />
        {t('tests.back')}
      </Link>
      {!isReady && (
        <Notice isError={Boolean(error)}>{t(error ? 'tests.loadError' : 'app.loading')}</Notice>
      )}
      {isReady && !session && <AtestavorumStart name={name} onStart={start} />}
      {isReady && session && (
        <AtestavorumResult
          name={name}
          pages={data.pages}
          answers={data.answers}
          session={session}
          onRestart={start}
        />
      )}
    </main>
  );
}

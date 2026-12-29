import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { TEST_TIME } from '../../config/tests.js';
import { Timer } from './Timer.jsx';

/**
 * A test in a list, with its state: not started, the time that is left, or `result` (an element).
 * `session` is from useTestSession, and `children` are the buttons after the link.
 */
export function TestRow({ address, name, session, result, children }) {
  const { t } = useTranslation();
  return (
    <li>
      <Link to={address}>
        <strong>{name}</strong>
        {session === null && <span>{t('tests.state.new')}</span>}
        {session && <SessionState session={session} result={result} />}
      </Link>
      {children}
    </li>
  );
}

function SessionState({ session: { startedAt, finishedAt }, result }) {
  const endsAt = startedAt + TEST_TIME.DURATION;
  const [isOver, setIsOver] = useState(() => Boolean(finishedAt) || Date.now() >= endsAt);
  return isOver ? result : <Timer endsAt={endsAt} onEnd={() => setIsOver(true)} hasIcon />;
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { TEST_TIME } from '../../config/tests.js';
import { Timer } from './Timer.jsx';

/**
 * A test in a list, with its state: not started, the time that is left, or `result` (an element).
 * `session` is from useTestSession, `minutes` is the time for the test, `overtime` how many minutes it can
 * go on after that, and `children` are the buttons after the link.
 */
export function TestRow({
  address,
  name,
  minutes = TEST_TIME.MINUTES,
  overtime = 0,
  session,
  result,
  children,
}) {
  const { t } = useTranslation();
  return (
    <li>
      <Link to={address}>
        <strong>{name}</strong>
        {session === null && <span>{t('tests.state.new')}</span>}
        {session && (
          <SessionState session={session} minutes={minutes} overtime={overtime} result={result} />
        )}
      </Link>
      {children}
    </li>
  );
}

function SessionState({ session: { startedAt, finishedAt }, minutes, overtime, result }) {
  const endsAt = startedAt + minutes * TEST_TIME.MINUTE;
  const [isOver, setIsOver] = useState(
    () => Boolean(finishedAt) || Date.now() >= endsAt + overtime * TEST_TIME.MINUTE,
  );
  return isOver ? result : (
    <Timer
      endsAt={endsAt}
      minutes={minutes}
      overtime={overtime}
      onEnd={() => setIsOver(true)}
      hasIcon
    />
  );
}

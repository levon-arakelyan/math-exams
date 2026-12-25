import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';

const SECOND = 1000;
const SECONDS = 60;

const getSecondsLeft = (endsAt) => Math.max(0, Math.ceil((endsAt - Date.now()) / SECOND));

/** 2:59:07 */
function formatTime(seconds) {
  const minutes = Math.floor(seconds / SECONDS);
  const parts = [minutes % SECONDS, seconds % SECONDS].map((part) => String(part).padStart(2, '0'));
  return [Math.floor(minutes / SECONDS), ...parts].join(':');
}

/** The time that is left. It reads the clock, so it is right even after the page was closed. */
export function Timer({ endsAt, onEnd }) {
  const { t } = useTranslation();
  const [seconds, setSeconds] = useState(() => getSecondsLeft(endsAt));

  const tick = useEffectEvent(() => {
    const left = getSecondsLeft(endsAt);
    setSeconds(left);
    if (left === 0) onEnd?.();
  });
  useEffect(() => {
    tick();
    const timer = setInterval(() => tick(), TEST_TIME.TICK);
    return () => clearInterval(timer);
  }, [endsAt]);

  const isEnding = seconds * SECOND <= TEST_TIME.WARNING;
  return (
    <span
      role="timer"
      className={isEnding ? 'timer is-ending' : 'timer'}
      aria-label={t('tests.timer')}
      title={t('tests.timer')}
    >
      {formatTime(seconds)}
    </span>
  );
}

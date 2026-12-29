import { useEffect, useEffectEvent, useState } from 'react';
import { TEST_TIME } from '../config/tests.js';

const getSecondsLeft = (endsAt, now) =>
  Math.max(0, Math.ceil((endsAt - now) / TEST_TIME.SECOND));

/**
 * The seconds until `endsAt`, when `onEnd` is called. They are read from the clock, so they are right
 * even after the page was closed. With `stoppedAt` they are those that were left then.
 */
export function useSecondsLeft(endsAt, { onEnd, stoppedAt } = {}) {
  const [seconds, setSeconds] = useState(() => getSecondsLeft(endsAt, stoppedAt ?? Date.now()));
  const tick = useEffectEvent(() => {
    const left = getSecondsLeft(endsAt, Date.now());
    setSeconds(left);
    if (left === 0) onEnd?.();
  });
  useEffect(() => {
    if (stoppedAt) return undefined;
    tick();
    const timer = setInterval(() => tick(), TEST_TIME.TICK);
    return () => clearInterval(timer);
  }, [endsAt, stoppedAt]);
  return stoppedAt ? getSecondsLeft(endsAt, stoppedAt) : seconds;
}

/** If so little time is left that the timer warns about it */
export const isEndingSoon = (seconds) => seconds * TEST_TIME.SECOND <= TEST_TIME.WARNING;

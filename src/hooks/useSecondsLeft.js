import { useEffect, useEffectEvent, useState } from 'react';
import { TEST_TIME } from '../config/tests.js';

const getSecondsLeft = (endsAt, now, overtime) =>
  Math.ceil(Math.max(-overtime, endsAt - now) / TEST_TIME.SECOND);

/**
 * The seconds until `endsAt`, when `onEnd` is called. With `overtime` (in milliseconds) that is so much
 * later, and the seconds after `endsAt` are negative. They are read from the clock, so they are right
 * even after the page was closed. With `stoppedAt` they are those that were left then.
 */
export function useSecondsLeft(endsAt, { onEnd, stoppedAt, overtime = 0 } = {}) {
  const [seconds, setSeconds] = useState(() =>
    getSecondsLeft(endsAt, stoppedAt ?? Date.now(), overtime),
  );
  const tick = useEffectEvent(() => {
    const now = Date.now();
    setSeconds(getSecondsLeft(endsAt, now, overtime));
    if (now >= endsAt + overtime) onEnd?.();
  });
  useEffect(() => {
    if (stoppedAt) return undefined;
    tick();
    const timer = setInterval(() => tick(), TEST_TIME.TICK);
    return () => clearInterval(timer);
  }, [endsAt, stoppedAt]);
  return stoppedAt ? getSecondsLeft(endsAt, stoppedAt, overtime) : seconds;
}

/** If so little of the whole time (`duration`) is left that the timer warns about it */
export const isEndingSoon = (seconds, duration) =>
  duration >= TEST_TIME.MIN_WARNED_DURATION && seconds * TEST_TIME.SECOND <= TEST_TIME.WARNING;

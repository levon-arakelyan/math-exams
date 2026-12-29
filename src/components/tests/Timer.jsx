import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { TEST_TIME } from '../../config/tests.js';
import { isEndingSoon, useSecondsLeft } from '../../hooks/useSecondsLeft.js';

const SECONDS = 60;
const MINUS = '−';

/** 2:59:07, or −0:05:20 after the end */
function formatTime(secondsLeft) {
  const seconds = Math.abs(secondsLeft);
  const minutes = Math.floor(seconds / SECONDS);
  const parts = [minutes % SECONDS, seconds % SECONDS].map((part) => String(part).padStart(2, '0'));
  return (secondsLeft < 0 ? MINUS : '') + [Math.floor(minutes / SECONDS), ...parts].join(':');
}

/**
 * The time that is left, or was left at `stoppedAt`. With `hasIcon` it has a stopwatch, and with
 * `hasLine` a line that shows how much of the whole time (`minutes`) it is. After the end it goes on for
 * `overtime` minutes.
 */
export function Timer({
  endsAt,
  minutes = TEST_TIME.MINUTES,
  overtime = 0,
  stoppedAt,
  onEnd,
  hasIcon = false,
  hasLine = false,
}) {
  const { t } = useTranslation();
  const seconds = useSecondsLeft(endsAt, {
    onEnd,
    stoppedAt,
    overtime: overtime * TEST_TIME.MINUTE,
  });
  const label = t(seconds < 0 ? 'tests.overtime' : 'tests.timer');
  const duration = minutes * TEST_TIME.MINUTE;
  return (
    <span
      role="timer"
      className={isEndingSoon(seconds, duration) ? 'timer is-ending' : 'timer'}
      aria-label={label}
      title={label}
    >
      {hasIcon && <FontAwesomeIcon icon={ICONS.TIMER} />}
      {formatTime(seconds)}
      {hasLine && (
        <span
          className="part-line"
          style={{ '--part': (Math.max(0, seconds) * TEST_TIME.SECOND) / duration }}
        />
      )}
    </span>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { TEST_TIME } from '../../config/tests.js';
import { isEndingSoon, useSecondsLeft } from '../../hooks/useSecondsLeft.js';

const SECONDS = 60;

/** 2:59:07 */
function formatTime(seconds) {
  const minutes = Math.floor(seconds / SECONDS);
  const parts = [minutes % SECONDS, seconds % SECONDS].map((part) => String(part).padStart(2, '0'));
  return [Math.floor(minutes / SECONDS), ...parts].join(':');
}

/**
 * The time that is left, or was left at `stoppedAt`. With `hasIcon` it has a stopwatch, and with `hasLine` a line that shows how
 * much of the whole time it is.
 */
export function Timer({ endsAt, stoppedAt, onEnd, hasIcon = false, hasLine = false }) {
  const { t } = useTranslation();
  const seconds = useSecondsLeft(endsAt, { onEnd, stoppedAt });
  return (
    <span
      role="timer"
      className={isEndingSoon(seconds) ? 'timer is-ending' : 'timer'}
      aria-label={t('tests.timer')}
      title={t('tests.timer')}
    >
      {hasIcon && <FontAwesomeIcon icon={ICONS.TIMER} />}
      {formatTime(seconds)}
      {hasLine && (
        <span
          className="part-line"
          style={{ '--part': (seconds * TEST_TIME.SECOND) / TEST_TIME.DURATION }}
        />
      )}
    </span>
  );
}

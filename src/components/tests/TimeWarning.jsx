import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useLocation } from 'react-router';
import { MIASNAKAN_ID } from '../../config/exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { TEST_LANGUAGE, TEST_TIME } from '../../config/tests.js';
import { isEndingSoon, useSecondsLeft } from '../../hooks/useSecondsLeft.js';
import { useTestToWarn } from '../../hooks/useTestToWarn.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';

/** Says on any page that a running test ends soon. */
export function TimeWarning() {
  const found = useTestToWarn();
  if (!found) return null;
  const { test, startedAt, endsAt, setWarned } = found;
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      <Waiting key={`${test.id}-${startedAt}`} test={test} endsAt={endsAt} onClose={setWarned} />
    </LanguageScope>
  );
}

/** Nothing until little time is left */
function Waiting({ test, endsAt, onClose }) {
  const seconds = useSecondsLeft(endsAt);
  if (seconds === 0 || !isEndingSoon(seconds)) return null;
  const minutes = Math.ceil((seconds * TEST_TIME.SECOND) / TEST_TIME.MINUTE);
  return <Message test={test} minutes={minutes} onClose={onClose} />;
}

/** Closes by itself, but not while the mouse or the focus is on it. */
function Message({ test, minutes, onClose }) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const address = generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: test.id });
  const messageRef = useRef(null);
  const [isHeld, setIsHeld] = useState(false);

  // As a popover it is above everything, also above an open window.
  useEffect(() => {
    messageRef.current.showPopover();
  }, []);

  const close = useEffectEvent(onClose);
  useEffect(() => {
    if (isHeld) return undefined;
    const timer = setTimeout(() => close(), TEST_TIME.WARNING_DURATION);
    return () => clearTimeout(timer);
  }, [isHeld]);

  return (
    <div
      ref={messageRef}
      popover="manual"
      className="time-warning"
      role="alert"
      lang={TEST_LANGUAGE}
      // After a tap, a finger would never leave it.
      onPointerEnter={({ pointerType }) => setIsHeld(pointerType === 'mouse')}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      <FontAwesomeIcon icon={ICONS.TIMER} />
      {pathname === address ? (
        <p>
          <strong>{t('tests.timeWarning', { minutes })}</strong> {t('tests.timeWarningNote')}
        </p>
      ) : (
        <p>
          <strong>
            {t('tests.timeWarningElsewhere', { test: getTestDetails(t, test), minutes })}
          </strong>{' '}
          <Link to={address} onClick={onClose}>
            {t('tests.returnToTest')}
          </Link>
        </p>
      )}
      <button
        type="button"
        title={t('modal.close')}
        aria-label={t('modal.close')}
        onClick={onClose}
      >
        <FontAwesomeIcon icon={ICONS.REMOVE} />
      </button>
    </div>
  );
}

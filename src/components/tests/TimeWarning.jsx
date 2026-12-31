import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useLocation } from 'react-router';
import { findAnyExam } from '../../config/all-exams.js';
import { ATESTAVORUM_ID } from '../../config/atestavorum.js';
import { hasExamTests } from '../../config/exam-tests.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { TEST_TIME, TIME_WARNING } from '../../config/tests.js';
import { useSecondsLeft } from '../../hooks/useSecondsLeft.js';
import { useTestToWarn } from '../../hooks/useTestToWarn.js';
import { getExamTestName } from '../../i18n/getExamTestName.js';
import { getPaperName } from '../../i18n/getPaperName.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';
import { getPaperTiming } from '../../services/atestavorum-created.js';

/** Says on any page that a running test ends soon, or that its time ran out. */
export function TimeWarning() {
  const found = useTestToWarn();
  if (!found) return null;
  const { id, examId, test, startedAt, type, from, until, end, setWarned } = found;
  return (
    <LanguageScope language={findAnyExam(examId).language}>
      <Waiting
        key={`${id}-${startedAt}`}
        examId={examId}
        test={test}
        type={type}
        from={from}
        until={until}
        end={end}
        onClose={setWarned}
      />
    </LanguageScope>
  );
}

/** Nothing until `from`. At `until` it makes room for the next warning. */
function Waiting({ from, until, end, ...message }) {
  const seconds = useSecondsLeft(until, { onEnd: message.onClose });
  const left = seconds * TEST_TIME.SECOND;
  if (seconds === 0 || left > until - from) return null;
  const minutes = Math.ceil((left + end - until) / TEST_TIME.MINUTE);
  return <Message {...message} minutes={minutes} />;
}

/** Closes by itself, but not while the mouse or the focus is on it. */
function Message({ examId, test, type, minutes, onClose }) {
  const { t, i18n } = useTranslation();
  const { pathname } = useLocation();
  const address = generatePath(ROUTES.TEST, { examId, testId: test.id });
  // Only the tests of Միասնական have a blank.
  const isAtestavorum = examId === ATESTAVORUM_ID;
  const isExamTest = hasExamTests(examId);
  const name =
    (isExamTest && getExamTestName(t, findAnyExam(examId), test)) ||
    (isAtestavorum ? getPaperName(t, test) : getTestDetails(t, test));
  const isEnding = type === TIME_WARNING.ENDING;
  const texts = isEnding
    ? { here: 'tests.timeWarning', elsewhere: 'tests.timeWarningElsewhere' }
    : {
        here: `atestavorum.timeWarnings.${type}.here`,
        elsewhere: `atestavorum.timeWarnings.${type}.elsewhere`,
      };
  const overtime = isAtestavorum ? getPaperTiming(test).overtime : 0;
  const paperNote = overtime > 0 && t('atestavorum.timeWarningNote', { minutes: overtime });
  const note =
    (isExamTest && t('examTests.timeWarningNote')) ||
    (isAtestavorum ? paperNote : t('tests.timeWarningNote'));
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
      lang={i18n.language}
      // After a tap, a finger would never leave it.
      onPointerEnter={({ pointerType }) => setIsHeld(pointerType === 'mouse')}
      onPointerLeave={() => setIsHeld(false)}
      onFocus={() => setIsHeld(true)}
      onBlur={() => setIsHeld(false)}
    >
      <FontAwesomeIcon icon={ICONS.TIMER} />
      {pathname === address ? (
        <p>
          <strong>{t(texts.here, { minutes })}</strong> {isEnding && note}
        </p>
      ) : (
        <p>
          <strong>{t(texts.elsewhere, { test: name, minutes })}</strong>{' '}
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

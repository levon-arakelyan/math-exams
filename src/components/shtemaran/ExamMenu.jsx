import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink, useParams } from 'react-router';
import { ALL_EXAMS, findAnyExam } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { SYNC_STATUS } from '../../config/sync.js';
import { useSyncStatus } from '../../hooks/useSyncStatus.js';
import { logOut } from '../../storage/sync.js';

const MENU_ID = 'exam-menu';

/** The name of the open exam, which opens the links to all exams, the library and leaving the site. The library has no exam. */
export function ExamMenu() {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const exam = findAnyExam(useParams().examId);
  const close = () => menuRef.current.hidePopover();
  return (
    <>
      <button type="button" className="exam-menu-button" popoverTarget={MENU_ID}>
        {exam?.name ?? t('library.title')}
        <FontAwesomeIcon icon={ICONS.OPEN} />
      </button>
      <nav
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        className="exam-menu"
        aria-label={t('app.menu')}
      >
        {ALL_EXAMS.map((exam) => (
          <NavLink
            key={exam.id}
            to={generatePath(ROUTES.EXAM, { examId: exam.id })}
            onClick={close}
          >
            {exam.name}
          </NavLink>
        ))}
        <NavLink className="exam-menu-library" to={ROUTES.LIBRARY} onClick={close}>
          {t('library.title')}
        </NavLink>
        <Account />
      </nav>
    </>
  );
}

/** If the answers are saved for all devices, and the button to leave the site. */
function Account() {
  const { t } = useTranslation();
  const status = useSyncStatus();
  const [isLeaving, setIsLeaving] = useState(false);
  const leave = () => {
    setIsLeaving(true);
    logOut();
  };
  return (
    <div className="exam-menu-account">
      <button type="button" disabled={isLeaving} onClick={leave}>
        <FontAwesomeIcon icon={ICONS.LOG_OUT} /> {t(isLeaving ? 'account.leaving' : 'account.logOut')}
      </button>
      {status !== SYNC_STATUS.OFF && (
        <p className="hint" role="status">
          {t(`account.sync.${status}`)}
        </p>
      )}
    </div>
  );
}

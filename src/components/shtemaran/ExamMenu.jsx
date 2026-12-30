import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink, useParams } from 'react-router';
import { ALL_EXAMS, findAnyExam } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';

const MENU_ID = 'exam-menu';

/** The name of the open exam, which opens the links to all exams and the library. The library has no exam. */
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
      </nav>
    </>
  );
}

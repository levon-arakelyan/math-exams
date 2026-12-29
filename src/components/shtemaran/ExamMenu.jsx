import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink, useParams } from 'react-router';
import { ALL_EXAMS, findAnyExam } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';

const MENU_ID = 'exam-menu';

/** The name of the open exam, which opens the links to all exams. */
export function ExamMenu() {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const { name } = findAnyExam(useParams().examId);
  return (
    <>
      <button type="button" className="exam-menu-button" popoverTarget={MENU_ID}>
        {name}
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
            onClick={() => menuRef.current.hidePopover()}
          >
            {exam.name}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

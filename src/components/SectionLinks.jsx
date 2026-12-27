import { useTranslation } from 'react-i18next';
import { generatePath, NavLink, useMatch, useParams } from 'react-router';
import { findAnyExam, SECTION_ROUTES } from '../config/all-exams.js';
import { ROUTES } from '../config/routes.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

/** The parts of the open exam, below the header. The page of the exam itself has cards instead. */
export function SectionLinks() {
  const exam = findAnyExam(useParams().examId);
  const isExamHome = useMatch(ROUTES.EXAM);
  if (!exam || isExamHome) return null;
  return (
    <LanguageScope language={exam.language}>
      <Links exam={exam} />
    </LanguageScope>
  );
}

function Links({ exam }) {
  const { t } = useTranslation();
  return (
    <nav className="section-links" aria-label={exam.name} lang={exam.language}>
      {exam.sections.map((section) => (
        <NavLink key={section} to={generatePath(SECTION_ROUTES[section], { examId: exam.id })}>
          {t(`sections.${section}.name`)}
        </NavLink>
      ))}
    </nav>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link, useParams } from 'react-router';
import { findAnyExam, SECTION, SECTION_ROUTES } from '../config/all-exams.js';
import { ICONS } from '../config/icons.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getExamTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

export function ExamHomePage() {
  const exam = findAnyExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  return (
    <LanguageScope language={exam.language}>
      <ExamHome key={exam.id} exam={exam} />
    </LanguageScope>
  );
}

/** Links to the parts of an exam. */
function ExamHome({ exam }) {
  return (
    <main className="layout is-exam-home" lang={exam.language}>
      <title>{exam.name}</title>
      <h2>{exam.name}</h2>
      <ul className="section-cards">
        {exam.sections.map((section) => (
          <li key={section}>
            <Link
              className="section-card"
              to={generatePath(SECTION_ROUTES[section], { examId: exam.id })}
            >
              <FontAwesomeIcon icon={ICONS.SECTIONS[section]} />
              <SectionText exam={exam} section={section} />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}

function SectionText({ exam, section }) {
  const { t } = useTranslation();
  return (
    <span className="section-text">
      <strong>{t(`sections.${section}.name`)}</strong>
      <span className="hint">{t(`sections.${section}.hint`)}</span>
      <span className="section-count">
        {section === SECTION.QUESTIONS && <QuestionCount exam={exam} />}
        {section === SECTION.TESTS && t('sections.tests.count', { count: exam.tests.length })}
        {section === SECTION.TOPICS &&
          t('sections.topics.count', { count: getExamTopics(exam).length })}
      </span>
    </span>
  );
}

/** The number is known when the questions are loaded. The link works before. */
function QuestionCount({ exam }) {
  const { t } = useTranslation();
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  return t('sections.questions.count', { count: questions?.length ?? t('sections.unknownCount') });
}

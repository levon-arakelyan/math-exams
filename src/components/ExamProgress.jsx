import { useTranslation } from 'react-i18next';
import { useMatch } from 'react-router';
import { findExam } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useProgress } from '../hooks/useProgress.jsx';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { questionLoader } from '../storage/bank.js';
import { ScreenText } from './ScreenText.jsx';

/** How many questions of the open question bank are answered. Other pages don't have it. */
export function ExamProgress() {
  const exam = findExam(useMatch(ROUTES.QUESTIONS)?.params.examId);
  return (
    exam && (
      <LanguageScope language={exam.language}>
        <AnsweredCount exam={exam} />
      </LanguageScope>
    )
  );
}

function AnsweredCount({ exam }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  if (!questions) return null;
  const counts = {
    answered: questions.filter(({ id }) => progress[id]).length,
    total: questions.length,
  };
  return (
    <div className="progress" lang={exam.language}>
      <ScreenText text={t('app.progress', counts)} shortText={t('app.progressShort', counts)} />
    </div>
  );
}

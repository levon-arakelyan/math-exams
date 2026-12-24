import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { findExam } from '../config/exams.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { useProgress } from '../hooks/useProgress.jsx';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { questionLoader } from '../storage/bank.js';

/** How many questions of the open exam are answered. Other pages don't have it. */
export function ExamProgress() {
  const exam = findExam(useParams().examId);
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
  const answered = questions.filter(({ id }) => progress[id]).length;
  return (
    <div className="progress" lang={exam.language}>
      {t('app.progress', { answered, total: questions.length })}
    </div>
  );
}

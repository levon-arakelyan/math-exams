import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ROUTES } from '../../config/routes.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { countQuestions } from '../../services/topic-list.js';
import { questionLoader } from '../../storage/bank.js';

/** Opens the questions of an exam about a topic. It works before their number is known. */
export function PracticeLink({ topic, exam }) {
  const { t } = useTranslation();
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  return (
    <Link
      className="practice-link"
      to={generatePath(ROUTES.EXAM_TOPIC, { examId: exam.id, topicId: topic.id })}
    >
      {questions
        ? t('lesson.practiceCount', { exam: exam.name, count: countQuestions(topic, exam.id, questions) })
        : t('lesson.practiceExam', { exam: exam.name })}
    </Link>
  );
}

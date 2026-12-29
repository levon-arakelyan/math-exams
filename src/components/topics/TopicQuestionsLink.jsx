import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { SECTION } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';

/** Next to the title of a lesson: opens the questions about it, if there are any. */
export function TopicQuestionsLink({ exam, topic, count }) {
  const { t } = useTranslation();
  if (count === 0) return null;
  return (
    <Link
      className="topic-questions-link"
      to={generatePath(ROUTES.TOPIC_QUESTIONS, { examId: exam.id, topicId: topic.id })}
    >
      <FontAwesomeIcon icon={ICONS.SECTIONS[SECTION.QUESTIONS]} />
      {t('lesson.showQuestions', { number: count ?? t('topicList.unknownCount') })}
    </Link>
  );
}

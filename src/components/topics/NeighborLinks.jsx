import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { getTopicName } from '../../services/topic-structure.js';
import { getExamTopics } from '../../services/topic-list.js';

/** The topics before and after this one in the list of the exam. */
export function NeighborLinks({ topic, exam }) {
  const { t, i18n } = useTranslation();
  const topics = getExamTopics(exam);
  const index = topics.findIndex(({ id }) => id === topic.id);
  const previous = topics[index - 1];
  const next = topics[index + 1];
  const addressOf = ({ id }) =>
    generatePath(ROUTES.LESSON, { examId: exam.id, topicId: id });
  return (
    <nav className="topic-neighbors" aria-label={t('lesson.neighbors')}>
      {previous && (
        <Link className="text-link" to={addressOf(previous)}>
          <FontAwesomeIcon icon={ICONS.PREVIOUS} />
          {getTopicName(previous.id, i18n.language)}
        </Link>
      )}
      {next && (
        <Link className="text-link is-next" to={addressOf(next)}>
          {getTopicName(next.id, i18n.language)}
          <FontAwesomeIcon icon={ICONS.NEXT} />
        </Link>
      )}
    </nav>
  );
}

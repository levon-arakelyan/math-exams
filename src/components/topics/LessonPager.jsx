import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { getNeighbors } from '../../services/topic-list.js';
import { getTopicName } from '../../services/topic-structure.js';

/** Below a lesson: the topics before and after it. */
export function LessonPager({ exam, topic }) {
  const { t } = useTranslation();
  const { previous, next } = getNeighbors(exam, topic);
  return (
    <nav className="lesson-pager" aria-label={t('lesson.neighbors')}>
      {previous && <NeighborLink exam={exam} topic={previous} icon={ICONS.PREVIOUS} />}
      {next && <NeighborLink exam={exam} topic={next} icon={ICONS.NEXT} isNext />}
    </nav>
  );
}

/** The name of the topic is shown when the pointer is over the link. */
function NeighborLink({ exam, topic, icon, isNext = false }) {
  const { t, i18n } = useTranslation();
  return (
    <Link
      className={isNext ? 'neighbor-link is-next' : 'neighbor-link'}
      to={generatePath(ROUTES.LESSON, { examId: exam.id, topicId: topic.id })}
      title={getTopicName(topic.id, i18n.language)}
    >
      <FontAwesomeIcon icon={icon} />
      <span>{t(isNext ? 'lesson.nextTopic' : 'lesson.previousTopic')}</span>
    </Link>
  );
}

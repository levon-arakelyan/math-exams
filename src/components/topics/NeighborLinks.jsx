import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { TOPICS } from '../../config/topics.js';
import { getTopicName } from '../../i18n/index.js';

export function NeighborLinks({ topic }) {
  const { t, i18n } = useTranslation();
  const index = TOPICS.indexOf(topic);
  const previous = TOPICS[index - 1];
  const next = TOPICS[index + 1];
  const addressOf = ({ id }) => generatePath(ROUTES.LESSON, { topicId: id });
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

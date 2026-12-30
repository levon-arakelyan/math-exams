import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { useKeepVisible } from '../../hooks/useKeepVisible.js';
import { getCategoryName, getTopicName } from '../../services/topic-structure.js';

/**
 * The categories in the panel. `category` is the current one, and `onChoose` gets the pressed one.
 * With `topicId`, the topics of the categories in `openCategories` are listed too. They open their
 * lessons, or their pages at another `route`. With `counts`, the numbers of questions by topic ID as
 * { answered, total }, they are next to the topics, and the categories have arrows.
 */
export function TopicTree({
  exam,
  route = ROUTES.LESSON,
  groups,
  category,
  onChoose,
  topicId,
  openCategories,
  onOpenTopic,
  counts,
}) {
  const { t, i18n } = useTranslation();
  const listRef = useRef(null);
  const chosenRef = useRef(null);
  useKeepVisible(listRef, chosenRef, topicId ?? category);

  return (
    <nav ref={listRef} className="book-list topic-tree" aria-label={t('topicList.title')}>
      {groups.map(({ category: id, number, topics }) => {
        const isOpen = openCategories?.includes(id);
        return (
          <div key={id}>
            <button
              ref={!topicId && id === category ? chosenRef : undefined}
              type="button"
              className="book-section"
              title={getCategoryName(id, i18n.language)}
              aria-current={id === category ? 'true' : undefined}
              aria-expanded={isOpen}
              onClick={() => onChoose(id)}
            >
              <b>{number}</b>
              <span>{getCategoryName(id, i18n.language)}</span>
              {counts ? (
                <FontAwesomeIcon className="topic-arrow" icon={ICONS.OPEN} />
              ) : (
                <small>{topics.length}</small>
              )}
            </button>
            {isOpen && (
              <ul className="topic-branch">
                {topics.map((topic) => (
                  <li key={topic.id}>
                    <Link
                      ref={topic.id === topicId ? chosenRef : undefined}
                      to={generatePath(route, { examId: exam.id, topicId: topic.id })}
                      aria-current={topic.id === topicId ? 'page' : undefined}
                      title={getTopicName(topic.id, i18n.language)}
                      onClick={onOpenTopic}
                    >
                      <span>{getTopicName(topic.id, i18n.language)}</span>
                      {counts?.[topic.id] && (
                        <small>
                          {t('shtemaran.solved', {
                            solved: counts[topic.id].answered,
                            total: counts[topic.id].total,
                          })}
                        </small>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

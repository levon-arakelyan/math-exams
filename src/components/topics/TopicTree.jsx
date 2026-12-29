import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ROUTES } from '../../config/routes.js';
import { useKeepVisible } from '../../hooks/useKeepVisible.js';
import { getCategoryName, getTopicName } from '../../services/topic-structure.js';

/**
 * The categories in the panel. `category` is the current one, and `onChoose` gets the pressed one.
 * With `topicId`, the topics of the categories in `openCategories` are listed too. They open their
 * lessons, or their pages at another `route`.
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
              <small>{topics.length}</small>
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

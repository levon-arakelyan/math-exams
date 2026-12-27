import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { getCategoryName, getTopicName, getTopicSummary } from '../../services/topic-structure.js';
import { getNextSort } from '../../services/topic-list.js';

/** `counts` holds the numbers of questions by topic ID, once they are known. */
export function TopicTable({ exam, topics, columns, sort, onSort, counts }) {
  return (
    <table className="topic-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <ColumnTitle
              key={column.key}
              {...column}
              direction={column.key === sort?.key ? sort.direction : undefined}
              onSort={() => onSort(getNextSort(sort, column.key))}
            />
          ))}
        </tr>
      </thead>
      <tbody>
        {topics.map((topic) => (
          <TopicRow key={topic.id} exam={exam} topic={topic} count={counts?.[topic.id]} />
        ))}
      </tbody>
    </table>
  );
}

function ColumnTitle({ title, className, canSort, direction, onSort }) {
  return (
    <th scope="col" className={className} aria-sort={direction}>
      <button type="button" className="sort-button" disabled={!canSort} onClick={onSort}>
        {title}
        <FontAwesomeIcon className="sort-icon" icon={ICONS.SORTED[direction] ?? ICONS.UNSORTED} />
      </button>
    </th>
  );
}

function TopicRow({ exam, topic, count }) {
  const { i18n } = useTranslation();
  return (
    <tr>
      <td className="topic-cell">
        <Link
          className="topic-name"
          to={generatePath(ROUTES.LESSON, { examId: exam.id, topicId: topic.id })}
        >
          {getTopicName(topic.id, i18n.language)}
        </Link>
        <p>{getTopicSummary(topic.id, i18n.language)}</p>
      </td>
      <td className="category-cell">{getCategoryName(topic.category, i18n.language)}</td>
      <CountCell exam={exam} topic={topic} count={count} />
    </tr>
  );
}

/** Opens the questions about the topic, if there are any. */
function CountCell({ exam, topic, count }) {
  const { t, i18n } = useTranslation();
  if (count === 0) return <td className="is-count is-empty">{count}</td>;
  const shownCount = count ?? t('topicList.unknownCount');
  const label = t('topicList.practiceLabel', {
    topic: getTopicName(topic.id, i18n.language),
    exam: exam.name,
    count: shownCount,
  });
  return (
    <td className="is-count">
      <Link
        to={generatePath(ROUTES.TOPIC_QUESTIONS, { examId: exam.id, topicId: topic.id })}
        aria-label={label}
      >
        <span className="count-number">{shownCount}</span>
        <span className="count-title"> {t('topicList.questionsShort')}</span>
      </Link>
    </td>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { EXAMS } from '../../config/exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { getCategoryName, getTopicName, getTopicSummary } from '../../i18n/index.js';
import { getNextSort, isInExam } from '../../services/topic-list.js';

/** `counts` holds the numbers of questions by exam and topic ID. */
export function TopicTable({ topics, columns, sort, onSort, counts }) {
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
          <TopicRow key={topic.id} topic={topic} counts={counts} />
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

function TopicRow({ topic, counts }) {
  const { i18n } = useTranslation();
  return (
    <tr>
      <td className="topic-cell">
        <Link className="topic-name" to={generatePath(ROUTES.LESSON, { topicId: topic.id })}>
          {getTopicName(topic.id, i18n.language)}
        </Link>
        <p>{getTopicSummary(topic.id, i18n.language)}</p>
      </td>
      <td className="category-cell">{getCategoryName(topic.category, i18n.language)}</td>
      {EXAMS.map((exam) => (
        <CountCell key={exam.id} topic={topic} exam={exam} count={counts[exam.id]?.[topic.id]} />
      ))}
    </tr>
  );
}

function CountCell({ topic, exam, count }) {
  const { t, i18n } = useTranslation();
  if (!isInExam(topic, exam.id)) return <td className="is-count is-empty">{t('topicList.notInExam')}</td>;
  const shownCount = count ?? t('topicList.unknownCount');
  const label = t('topicList.practiceLabel', {
    topic: getTopicName(topic.id, i18n.language),
    exam: exam.name,
    count: shownCount,
  });
  return (
    <td className="is-count">
      <Link to={generatePath(ROUTES.EXAM_TOPIC, { examId: exam.id, topicId: topic.id })} aria-label={label}>
        <span className="count-number">{shownCount}</span>
        <span className="count-exam"> {t('topicList.questions', { exam: exam.name })}</span>
      </Link>
    </td>
  );
}

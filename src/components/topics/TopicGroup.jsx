import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ROUTES } from '../../config/routes.js';
import { toGroupId } from '../../services/topic-list.js';
import { getCategoryName, getTopicName, getTopicSummary } from '../../services/topic-structure.js';

/**
 * A category with its topics. `counts` holds the numbers of questions, and `answeredCounts` of those
 * with an answer, once they are known.
 */
export function TopicGroup({
  exam,
  group: { category, number, topics },
  counts,
  answeredCounts,
}) {
  const { i18n } = useTranslation();
  return (
    <section id={toGroupId(category)} className="topic-group">
      <h3>
        <b>{number}</b>
        {getCategoryName(category, i18n.language)}
      </h3>
      <ul>
        {topics.map(({ id }) => (
          <li key={id}>
            <div className="topic-text">
              <Link to={generatePath(ROUTES.LESSON, { examId: exam.id, topicId: id })}>
                {getTopicName(id, i18n.language)}
              </Link>
              <p>{getTopicSummary(id, i18n.language)}</p>
            </div>
            <TopicProgress
              exam={exam}
              topicId={id}
              count={counts?.[id]}
              answered={answeredCounts?.[id]}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** How many questions about the topic, if there are any, are answered. The number opens them. */
function TopicProgress({ exam, topicId, count, answered = 0 }) {
  const { t, i18n } = useTranslation();
  if (count === 0) return null;
  const shownCount = count ?? t('topicList.unknownCount');
  return (
    <div className="topic-progress">
      <progress
        value={answered}
        max={count ?? 1}
        aria-label={t('topicList.answered', { answered, count: shownCount })}
      />
      <Link
        className="topic-count"
        to={generatePath(ROUTES.TOPIC_QUESTIONS, { examId: exam.id, topicId })}
        aria-label={t('topicList.practiceLabel', {
          topic: getTopicName(topicId, i18n.language),
          exam: exam.name,
          count: shownCount,
        })}
      >
        {t('topicList.countAnswered', { answered, number: shownCount })}
      </Link>
    </div>
  );
}

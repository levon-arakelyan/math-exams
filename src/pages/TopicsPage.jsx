import { useTranslation } from 'react-i18next';
import { Notice } from '../components/Notice.jsx';
import { LanguageSwitch } from '../components/topics/LanguageSwitch.jsx';
import { TopicFilters } from '../components/topics/TopicFilters.jsx';
import { TopicTable } from '../components/topics/TopicTable.jsx';
import { DEFAULT_TOPIC_SORT, TOPIC_LIST } from '../config/constants.js';
import { EXAMS } from '../config/exams.js';
import { TOPICS } from '../config/topics.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { useTopicCounts } from '../hooks/useTopicCounts.js';
import { filterTopics, NO_TOPIC_FILTERS, sortTopics } from '../services/topic-list.js';

/** The page with all topics. It can be used right away; the numbers of questions follow. */
export function TopicsPage() {
  const { t, i18n } = useTranslation();
  const [filters, setFilters] = usePageState('topicFilters', NO_TOPIC_FILTERS);
  const [sort, setSort] = usePageState('topicSort', DEFAULT_TOPIC_SORT);
  const counts = useTopicCounts();

  const topics = sortTopics(filterTopics(TOPICS, filters), sort, counts, i18n.language);
  const columns = [
    { key: TOPIC_LIST.NAME_KEY, title: t('topicList.topic'), canSort: true },
    { key: TOPIC_LIST.CATEGORY_KEY, title: t('topicList.category'), canSort: true },
    ...EXAMS.map(({ id, name }) => ({
      key: id,
      title: t('topicList.questions', { exam: name }),
      canSort: id in counts,
      className: 'is-count',
    })),
  ];

  return (
    <div className="layout is-topics">
      <title>{t('topicList.pageTitle')}</title>
      <main className="topics" lang={i18n.language}>
        <div className="topics-head">
          <h2>{t('topicList.title')}</h2>
          <LanguageSwitch />
        </div>
        <TopicFilters filters={filters} onChange={setFilters} sort={sort} onSort={setSort} columns={columns} />
        {topics.length > 0 ? (
          <TopicTable topics={topics} columns={columns} sort={sort} onSort={setSort} counts={counts} />
        ) : (
          <Notice>{t('topicList.noMatches')}</Notice>
        )}
      </main>
    </div>
  );
}

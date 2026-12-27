import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { LanguageSwitch } from '../components/topics/LanguageSwitch.jsx';
import { TopicFilters } from '../components/topics/TopicFilters.jsx';
import { TopicTable } from '../components/topics/TopicTable.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { DEFAULT_TOPIC_SORT, TOPIC_LIST } from '../config/constants.js';
import { useLoaded } from '../hooks/useLoaded.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { TopicLanguage } from '../i18n/TopicLanguage.jsx';
import {
  countByTopic,
  filterTopics,
  getExamTopics,
  NO_TOPIC_FILTERS,
  sortTopics,
} from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { DefaultPage } from './DefaultPage.jsx';

export function TopicsPage() {
  const exam = findAnyExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  return (
    <TopicLanguage key={exam.id} exam={exam}>
      <Topics exam={exam} />
    </TopicLanguage>
  );
}

/** The topics of an exam. The page can be used right away; the numbers of questions follow. */
function Topics({ exam }) {
  const { t, i18n } = useTranslation();
  const [filters, setFilters] = usePageState(`topicFilters-${exam.id}`, NO_TOPIC_FILTERS);
  const [sort, setSort] = usePageState('topicSort', DEFAULT_TOPIC_SORT);
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  const counts = useMemo(() => questions && countByTopic(exam, questions), [exam, questions]);

  const matches = filterTopics(getExamTopics(exam), filters);
  const topics = sortTopics(matches, sort, counts, i18n.language);
  const columns = [
    { key: TOPIC_LIST.NAME_KEY, title: t('topicList.topic'), canSort: true },
    { key: TOPIC_LIST.CATEGORY_KEY, title: t('topicList.category'), canSort: true },
    {
      key: TOPIC_LIST.COUNT_KEY,
      title: t('topicList.questions'),
      canSort: Boolean(counts),
      className: 'is-count',
    },
  ];

  return (
    <div className="layout is-topics">
      <title>{t('topicList.pageTitle', { exam: exam.name })}</title>
      <main className="topics" lang={i18n.language}>
        <div className="topics-head">
          <h2>{t('topicList.title')}</h2>
          {exam.hasLanguageChoice && <LanguageSwitch />}
        </div>
        <TopicFilters
          exam={exam}
          filters={filters}
          onChange={setFilters}
          sort={sort}
          onSort={setSort}
          columns={columns}
        />
        {topics.length > 0 ? (
          <TopicTable
            exam={exam}
            topics={topics}
            columns={columns}
            sort={sort}
            onSort={setSort}
            counts={counts}
          />
        ) : (
          <Notice>{t('topicList.noMatches')}</Notice>
        )}
      </main>
    </div>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { TopicGroup } from '../components/topics/TopicGroup.jsx';
import { TopicsFrame, TopicsHead } from '../components/topics/TopicsFrame.jsx';
import { TopicTree } from '../components/topics/TopicTree.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { MAX_SEARCH_LENGTH, NARROW_SCREEN, TOPICS_PANEL_ID } from '../config/constants.js';
import { ICONS } from '../config/icons.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePanel } from '../hooks/usePanel.js';
import { useSavedScroll } from '../hooks/useSavedScroll.js';
import { useScrollSpy } from '../hooks/useScrollSpy.js';
import { useAnsweredCounts, useTopicCounts } from '../hooks/useTopicCounts.js';
import { TopicLanguage } from '../i18n/TopicLanguage.jsx';
import {
  filterTopics,
  getExamTopics,
  groupTopics,
  NO_TOPIC_FILTERS,
  toGroupId,
} from '../services/topic-list.js';
import { DefaultPage } from './DefaultPage.jsx';

/** The topics of an exam. Its lessons are in TopicLessonPage.jsx. */
export function TopicTreePage() {
  const exam = findAnyExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  return (
    <TopicLanguage exam={exam}>
      <Topics key={exam.id} exam={exam} />
    </TopicLanguage>
  );
}

function Topics({ exam }) {
  const { t } = useTranslation();
  const [search, setSearch] = usePageState(`topicSearch-${exam.id}`, NO_TOPIC_FILTERS.search);
  const counts = useTopicCounts(exam);
  const answeredCounts = useAnsweredCounts(exam);
  const panel = usePanel(TOPICS_PANEL_ID, !useMediaQuery(NARROW_SCREEN));
  const scrollRef = useRef(null);

  const allTopics = getExamTopics(exam);
  const groups = groupTopics(exam, filterTopics(allTopics, { ...NO_TOPIC_FILTERS, search }));
  useSavedScroll(scrollRef, `topicScroll-${exam.id}`);
  const { currentId, openPart } = useScrollSpy(
    scrollRef,
    groups.map(({ category }) => toGroupId(category)),
  );

  const changeSearch = (event) => {
    setSearch(event.target.value);
    scrollRef.current.scrollTop = 0;
  };
  const tree = (
    <TopicTree
      exam={exam}
      groups={groups}
      category={groups.find(({ category }) => toGroupId(category) === currentId)?.category}
      onChoose={(category) => {
        panel.uncoverPage();
        openPart(toGroupId(category));
      }}
    />
  );

  return (
    <TopicsFrame
      exam={exam}
      title={t('topicList.pageTitle', { exam: exam.name })}
      panel={panel}
      tree={tree}
    >
      <TopicsHead
        panel={panel}
        title={t('topicList.title')}
        hint={t('topicList.size', { categories: exam.groups.length, topics: allTopics.length })}
      >
        <label className="topic-search">
          <FontAwesomeIcon icon={ICONS.SEARCH} />
          <input
            type="search"
            className="input"
            maxLength={MAX_SEARCH_LENGTH}
            placeholder={t('topicList.searchShort')}
            aria-label={t('topicList.searchShort')}
            value={search}
            onChange={changeSearch}
          />
        </label>
      </TopicsHead>
      <div ref={scrollRef} className="topics-scroll">
        {groups.map((group) => (
          <TopicGroup
            key={group.category}
            exam={exam}
            group={group}
            counts={counts}
            answeredCounts={answeredCounts}
          />
        ))}
        {groups.length === 0 && <Notice>{t('topicList.noMatches')}</Notice>}
      </div>
    </TopicsFrame>
  );
}

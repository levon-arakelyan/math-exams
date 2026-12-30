import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DOWNLOAD_SCOPE } from '../config/constants.js';
import { createPages } from '../services/exercises.js';
import { isAboutTopic } from '../services/filters.js';
import { getChosenTopics } from '../services/topic-list.js';
import { getCategoryName, getTopicName } from '../services/topic-structure.js';
import { useDownload } from './useDownload.js';
import { usePageState } from './usePageState.jsx';

const SCOPES = Object.values(DOWNLOAD_SCOPE);
const SCOPE_KEY = 'download-scope';

/**
 * Like useDownload, for a question bank by topic. `scope` lets students choose in the modal if the
 * PDF is about the open topic, its whole category or all topics. Each topic opens with its own.
 */
export function useTopicDownload(exam, topic, questions) {
  const { t, i18n } = useTranslation();
  const [chosen, setChosen] = usePageState(`${SCOPE_KEY}-${topic.id}`, DOWNLOAD_SCOPE.TOPIC);

  const pages = useMemo(() => {
    const { category } = topic;
    const select = (filters) => {
      const topics = getChosenTopics(exam, filters);
      const matches = questions.filter((question) =>
        topics.some((item) => isAboutTopic(question, item, exam.id)),
      );
      return createPages(matches, matches);
    };
    return {
      [DOWNLOAD_SCOPE.TOPIC]: select({ category, topicId: topic.id }),
      [DOWNLOAD_SCOPE.CATEGORY]: select({ category }),
      [DOWNLOAD_SCOPE.ALL]: createPages(questions, questions),
    };
  }, [exam, topic.id, topic.category, questions]);

  const names = {
    [DOWNLOAD_SCOPE.TOPIC]: getTopicName(topic.id, i18n.language),
    [DOWNLOAD_SCOPE.CATEGORY]: getCategoryName(topic.category, i18n.language),
  };
  const name = names[chosen];
  const download = useDownload(pages[chosen], name ? [{ name }] : []);

  return {
    ...download,
    fileTitle: name,
    scope: {
      label: t('atestavorum.download.title'),
      value: chosen,
      choices: SCOPES.map((value) => ({
        value,
        label: t(`atestavorum.download.${value}`, {
          name: names[value],
          count: pages[value].length,
        }),
      })),
      onChange: setChosen,
    },
  };
}

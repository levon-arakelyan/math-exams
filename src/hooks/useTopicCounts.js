import { useMemo } from 'react';
import { STATUS } from '../config/constants.js';
import { getStatus } from '../services/progress.js';
import { countByTopic } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { useLoaded } from './useLoaded.js';
import { useProgress } from './useProgress.jsx';

/** The numbers of questions of an exam by topic ID, or nothing until they are loaded */
export function useTopicCounts(exam) {
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  return useMemo(() => questions && countByTopic(exam, questions), [exam, questions]);
}

/** The same for the questions that already have an answer. A question can be about several topics. */
export function useAnsweredCounts(exam) {
  const { data: questions } = useLoaded(questionLoader, exam.dataDir);
  const { progress } = useProgress();
  return useMemo(() => {
    const isAnswered = ({ id }) => getStatus(progress, id) !== STATUS.UNANSWERED;
    return questions && countByTopic(exam, questions.filter(isAnswered));
  }, [exam, questions, progress]);
}

import { useEffect, useState } from 'react';
import { EXAMS } from '../config/exams.js';
import { countByTopic } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';

const countLoaded = () =>
  Object.fromEntries(
    EXAMS.map(({ id, dataDir }) => [id, questionLoader.peek(dataDir)])
      .filter(([, questions]) => questions)
      .map(([id, questions]) => [id, countByTopic(id, questions)]),
  );

/** Numbers of questions by exam and topic ID. An exam is missing until its questions are loaded. */
export function useTopicCounts() {
  const [counts, setCounts] = useState(countLoaded);

  useEffect(() => {
    let isCurrent = true;
    EXAMS.filter(({ dataDir }) => !questionLoader.peek(dataDir)).forEach(({ id, dataDir }) => {
      questionLoader.load(dataDir).then(
        (questions) =>
          isCurrent && setCounts((others) => ({ ...others, [id]: countByTopic(id, questions) })),
        (error) => console.error(error),
      );
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  return counts;
}

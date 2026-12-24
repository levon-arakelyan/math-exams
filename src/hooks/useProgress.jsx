import { createContext, use, useEffect, useState } from 'react';
import { BROWSER_DB } from '../config/constants.js';
import { isAnswerCorrect } from '../services/answer-checker.js';
import { getValue, setValue } from '../storage/browser-db.js';

const ProgressContext = createContext(null);

/** Keeps your answers. The pages wait until the saved ones are read. */
export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    getValue(BROWSER_DB.KEYS.PROGRESS).then(
      (saved) => setProgress(saved ?? {}),
      (error) => {
        // Practice still works if the browser blocks storage; answers just won't persist.
        console.error(error);
        setProgress({});
      },
    );
  }, []);

  if (!progress) return null;

  const update = (next) => {
    setProgress(next);
    setValue(BROWSER_DB.KEYS.PROGRESS, next).catch((error) => {
      console.error('Answers could not be saved in this browser.', error);
    });
  };

  const value = {
    progress,
    saveAnswer: ({ id, correctAnswer }, answer) =>
      update({ ...progress, [id]: { answer, isCorrect: isAnswerCorrect(answer, correctAnswer) } }),
    resetAnswer: ({ id }) => {
      const { [id]: _removed, ...rest } = progress;
      update(rest);
    },
  };
  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export const useProgress = () => use(ProgressContext);

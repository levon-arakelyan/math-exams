import { createContext, use, useEffect, useMemo, useState } from 'react';
import { BROWSER_DB } from '../config/constants.js';
import { isAnswerCorrect } from '../services/answer-checker.js';
import { shareAnswers } from '../services/merged-books.js';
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
    /** `copies` are the IDs of all questions that lose their answer with it. */
    resetAnswer: ({ id }, copies = [id]) =>
      update(Object.fromEntries(Object.entries(progress).filter(([key]) => !copies.includes(key)))),
  };
  return <ProgressContext value={value}>{children}</ProgressContext>;
}

/**
 * Inside, a question has the answer of any of its `copies`, which are from mergeBooks, and they are reset
 * together. A new answer is only saved for the question itself. Without `copies`, nothing is different.
 */
export function SharedProgress({ copies, children }) {
  const own = useProgress();
  const shared = useMemo(
    () => copies && shareAnswers(own.progress, copies),
    [own.progress, copies],
  );
  const value = copies
    ? {
        ...own,
        progress: shared,
        resetAnswer: (question) => own.resetAnswer(question, copies.get(question.id)),
      }
    : own;
  return <ProgressContext value={value}>{children}</ProgressContext>;
}

export const useProgress = () => use(ProgressContext);

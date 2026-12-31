import { createContext, use, useEffect, useMemo, useState } from 'react';
import { BROWSER_DB } from '../config/constants.js';
import { isAnswerCorrect } from '../services/answer-checker.js';
import { shareAnswers } from '../services/merged-books.js';
import { readRecords, subscribeToChanges, writeRecord } from '../storage/records.js';

const ProgressContext = createContext(null);

const GROUP = BROWSER_DB.KEYS.PROGRESS;
const PREFIX = `${GROUP}/`;

/** A record without an answer only remembers the first one. */
const getAnswers = (records) =>
  Object.fromEntries(Object.entries(records).filter(([, { answer }]) => answer !== undefined));

/** With `null` a record is deleted. */
function applyChanges(records, changes) {
  const next = { ...records };
  for (const [id, record] of changes) {
    if (record) next[id] = record;
    else delete next[id];
  }
  return next;
}

/**
 * Keeps your answers. The pages wait until the saved ones are read. A record is { answer, isCorrect, first },
 * and `first` is the first answer: it stays after a reset, so that teachers see what was difficult. Records
 * from before it was saved don't have it.
 */
export function ProgressProvider({ children }) {
  const [records, setRecords] = useState(null);
  const progress = useMemo(() => records && getAnswers(records), [records]);

  useEffect(() => {
    // Changes that come while the saved ones are read are newer.
    let early = [];
    const unsubscribe = subscribeToChanges((changes) => {
      const own = changes
        .filter(({ key }) => key.startsWith(PREFIX))
        .map(({ key, value }) => [key.slice(PREFIX.length), value]);
      if (own.length === 0) return;
      early.push(...own);
      setRecords((now) => now && applyChanges(now, own));
    });
    readRecords(GROUP).then(
      (saved) => {
        setRecords(applyChanges(Object.fromEntries(saved), early));
        early = [];
      },
      (error) => {
        // Practice still works if the browser blocks storage; answers just won't persist.
        console.error(error);
        setRecords({});
      },
    );
    return unsubscribe;
  }, []);

  if (!progress) return null;

  const update = (changes) => {
    setRecords((now) => applyChanges(now, changes));
    Promise.all(changes.map(([id, record]) => writeRecord(`${PREFIX}${id}`, record))).catch((error) => {
      console.error('Answers could not be saved in this browser.', error);
    });
  };

  const value = {
    progress,
    saveAnswer: ({ id, correctAnswer }, answer) => {
      const attempt = { answer, isCorrect: isAnswerCorrect(answer, correctAnswer) };
      const known = records[id];
      const first = known ? known.first : { ...attempt, answeredAt: Date.now() };
      update([[id, { ...attempt, ...(first && { first }) }]]);
    },
    /** `copies` are the IDs of all questions that lose their answer with it. */
    resetAnswer: ({ id }, copies = [id]) =>
      update(
        copies
          .filter((copy) => progress[copy])
          .map((copy) => [copy, records[copy].first ? { first: records[copy].first } : null]),
      ),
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

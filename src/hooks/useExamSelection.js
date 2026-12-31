import { useEffect, useMemo, useState } from 'react';
import { SELECTION_MODE, TEST_CODE } from '../config/created-tests.js';
import { EXAM_SELECTION } from '../config/exam-tests.js';
import {
  createChosenExamTest,
  fillExamTest,
  getExamMinutes,
  getExamQuestionCount,
  pickRandomExamItems,
  suggestExamMinutes,
} from '../services/exam-tests.js';
import { getNewExamTest, removeNewExamTest, saveNewExamTest } from '../storage/new-test.js';

/** `minutes` is what is written as the time, or null for the suggested time. */
const NOTHING = { mode: SELECTION_MODE.FREE, ids: [], minutes: null };

const isTime = (minutes) => minutes > 0 && minutes < TEST_CODE.MINUTES_LIMIT;

/**
 * The questions that the user chooses for a new test of SAT or ACT, like usePaperSelection. They are
 * kept in this browser until the test is made. `bank` is from useExamBank. It is null while anything
 * loads.
 */
export function useExamSelection(bank) {
  const { exam, items, usedIds } = bank;
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    let isCurrent = true;
    getNewExamTest(exam.id)
      .catch((error) => {
        // The page still works if the browser blocks storage.
        console.error(error);
        return undefined;
      })
      .then((found) => isCurrent && setSaved({ ...NOTHING, ...found }));
    return () => {
      isCurrent = false;
    };
  }, [exam]);
  const byId = useMemo(() => new Map(items?.map((item) => [item.id, item])), [items]);
  if (!saved || !items || !usedIds) return null;

  const { mode, minutes: written } = saved;
  const change = (changes) => {
    const next = { ...saved, ...changes };
    setSaved(next);
    saveNewExamTest(exam.id, next).catch(console.error);
  };
  // A question could be removed from the bank since then.
  const chosen = saved.ids.map((id) => byId.get(id)).filter(Boolean);
  const chosenIds = new Set(chosen.map(({ id }) => id));
  const setChosen = (next) => change({ ids: next.map(({ id }) => id) });

  const isWhole = mode === SELECTION_MODE.FULL;
  const needed = getExamQuestionCount(exam.id);
  const max = isWhole ? needed : EXAM_SELECTION.MAX_QUESTIONS;
  const left = max - chosen.length;
  const suggested = isWhole
    ? getExamMinutes(exam.id)
    : suggestExamMinutes(exam.id, chosen.length);
  const minutes = isWhole || written === null ? suggested : Number(written);
  const isComplete = isWhole ? left === 0 : chosen.length > 0 && left >= 0;

  return {
    mode,
    setMode: (next) => change({ mode: next }),
    isWhole,
    chosen,
    needed,
    max,
    canAdd: left > 0,
    isTooMany: left < 0,
    isChosen: (id) => chosenIds.has(id),
    isUsed: (id) => usedIds.has(id),
    add: (item) => setChosen([...chosen, item]),
    remove: (id) => setChosen(chosen.filter((item) => item.id !== id)),
    /** Adds up to `count` random questions of `from`, and returns them. */
    addRandom: (from, count) => {
      const picked = pickRandomExamItems(from, chosen, usedIds, Math.min(count, Math.max(0, left)));
      setChosen([...chosen, ...picked]);
      return picked;
    },
    /** Adds what is missing for a whole test. */
    fill: () => setChosen([...chosen, ...fillExamTest(bank, chosen)]),
    clear: () => change({ ids: [], minutes: null }),
    /** The text in the field for the time */
    writtenMinutes: isWhole ? String(suggested) : (written ?? String(suggested || '')),
    suggested,
    isSuggested: minutes === suggested,
    setMinutes: (next) => change({ minutes: next }),
    /** Returns the code of the test, or is null while it can't be made. */
    create:
      isComplete && isTime(minutes)
        ? () => {
            removeNewExamTest(exam.id).catch(console.error);
            return createChosenExamTest(exam.id, chosen, { isWhole, minutes });
          }
        : null,
  };
}

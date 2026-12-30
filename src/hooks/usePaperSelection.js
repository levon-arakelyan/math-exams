import { useEffect, useMemo, useState } from 'react';
import { DEFAULT_SPLIT, PAPER_SELECTION, PAPER_TYPES } from '../config/atestavorum-created.js';
import { SELECTION_MODE, TEST_CODE } from '../config/created-tests.js';
import {
  countTypes,
  createPaper,
  fillPaper,
  pickRandomItems,
  suggestPaperMinutes,
} from '../services/atestavorum-created.js';
import { getNewPaper, removeNewPaper, saveNewPaper } from '../storage/new-test.js';

/** `minutes` is what is written as the time, or null for the suggested time. */
const NOTHING = { mode: SELECTION_MODE.FREE, split: DEFAULT_SPLIT, ids: [], minutes: null };

const isTime = (minutes) => minutes > 0 && minutes < TEST_CODE.MINUTES_LIMIT;

/**
 * The questions that the user chooses for a new test for teachers, like useTestSelection. They are kept
 * in this browser until the test is made. `items` and `usedIds` are from usePaperBank. It is null while
 * anything loads.
 */
export function usePaperSelection(items, usedIds) {
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    let isCurrent = true;
    getNewPaper()
      .catch((error) => {
        // The page still works if the browser blocks storage.
        console.error(error);
        return undefined;
      })
      .then((found) => isCurrent && setSaved({ ...NOTHING, ...found }));
    return () => {
      isCurrent = false;
    };
  }, []);
  const byId = useMemo(() => new Map(items?.map((item) => [item.id, item])), [items]);
  if (!saved || !items || !usedIds) return null;

  const { mode, split, minutes: written } = saved;
  const change = (changes) => {
    const next = { ...saved, ...changes };
    setSaved(next);
    saveNewPaper(next).catch(console.error);
  };
  // A question could be removed from the bank since then.
  const chosen = saved.ids.map((id) => byId.get(id)).filter(Boolean);
  const chosenIds = new Set(chosen.map(({ id }) => id));
  const setChosen = (next) => change({ ids: next.map(({ id }) => id) });

  const isFull = mode === SELECTION_MODE.FULL;
  const counts = countTypes(chosen);
  /** How many questions of each type can still be added */
  const room = Object.fromEntries(
    PAPER_TYPES.map((type) => [type, isFull ? Math.max(0, split[type] - counts[type]) : Infinity]),
  );
  const left = PAPER_SELECTION.MAX_QUESTIONS - chosen.length;
  const suggested = suggestPaperMinutes(chosen.length);
  const minutes = written === null ? suggested : Number(written);
  const isComplete = isFull
    ? PAPER_TYPES.every((type) => counts[type] === split[type])
    : chosen.length > 0 && left >= 0;

  return {
    mode,
    setMode: (next) => change({ mode: next }),
    split,
    setSplit: (next) => change({ split: next }),
    chosen,
    counts,
    canAdd: (type) => room[type] > 0 && left > 0,
    /** If nothing fits any more because a test can't have more questions */
    isAtLimit: left <= 0,
    /** If there are enough questions of this type for a whole test */
    isTypeFull: (type) => room[type] === 0,
    isChosen: (id) => chosenIds.has(id),
    isUsed: (id) => usedIds.has(id),
    add: (item) => setChosen([...chosen, item]),
    remove: (id) => setChosen(chosen.filter((item) => item.id !== id)),
    /** Adds up to `count` random questions of `from`, and returns them. */
    addRandom: (from, count) => {
      const picked = pickRandomItems(from, chosen, usedIds, count, room, Math.max(0, left));
      setChosen([...chosen, ...picked]);
      return picked;
    },
    /** Adds what is missing for a whole test. */
    fill: () => setChosen([...chosen, ...fillPaper(items, usedIds, chosen, split)]),
    hasRoom: PAPER_TYPES.some((type) => room[type] > 0),
    clear: () => change({ ids: [], minutes: null }),
    /** The text in the field for the time */
    writtenMinutes: written ?? String(suggested || ''),
    suggested,
    isSuggested: written === null || minutes === suggested,
    setMinutes: (next) => change({ minutes: next }),
    /** Returns the code of the test, or is null while it can't be made. */
    create:
      isComplete && isTime(minutes)
        ? () => {
            removeNewPaper().catch(console.error);
            return createPaper(items, chosen, minutes);
          }
        : null,
  };
}

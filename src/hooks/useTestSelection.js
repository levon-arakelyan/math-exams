import { useEffect, useMemo, useState } from 'react';
import { KIND_ORDER, KIND_SIZE, SELECTION, SELECTION_MODE, TEST_CODE } from '../config/created-tests.js';
import {
  countKinds,
  countPoints,
  createChosenTest,
  fillTest,
  getExercises,
  isFullTest,
  KIND_COUNTS,
  pickRandom,
  suggestMinutes,
} from '../services/created-tests.js';
import { getNewTest, removeNewTest, saveNewTest } from '../storage/new-test.js';

/** `minutes` is what is written as the time, or null for the suggested time. */
const NOTHING = { mode: SELECTION_MODE.FREE, ids: [], minutes: null };

const isTime = (minutes) => Number.isInteger(minutes) && minutes > 0 && minutes < TEST_CODE.MINUTES_LIMIT;

/**
 * The exercises that the user chooses for a new test. They are kept in this browser until the test is
 * made. `questions` and `usedIds` are from useUsedExercises. It is null while anything loads.
 */
export function useTestSelection(questions, usedIds) {
  const [saved, setSaved] = useState(null);
  useEffect(() => {
    let isCurrent = true;
    getNewTest()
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
  const exercises = useMemo(() => questions && getExercises(questions), [questions]);
  const byId = useMemo(() => new Map(exercises?.map((page) => [page.id, page])), [exercises]);
  if (!saved || !exercises || !usedIds) return null;

  const { mode, minutes: written } = saved;
  const change = (changes) => {
    const next = { ...saved, ...changes };
    setSaved(next);
    saveNewTest(next).catch(console.error);
  };
  // An exercise could be removed from the books since then.
  const chosen = saved.ids.map((id) => byId.get(id)).filter(Boolean);
  const chosenIds = new Set(chosen.map(({ id }) => id));
  const setChosen = (pages) => change({ ids: pages.map(({ id }) => id) });

  const isFull = mode === SELECTION_MODE.FULL;
  const counts = countKinds(chosen);
  /** How many exercises of each kind can still be added */
  const room = new Map(
    KIND_ORDER.map((kind) => [
      kind,
      isFull ? Math.max(0, KIND_COUNTS.get(kind) - counts.get(kind)) : Infinity,
    ]),
  );
  const pointsLeft = SELECTION.MAX_POINTS - countPoints(chosen);
  const suggested = suggestMinutes(chosen);
  const minutes = written === null ? suggested : Number(written);
  const isComplete = isFull ? isFullTest(chosen) : chosen.length > 0 && pointsLeft >= 0;

  return {
    exercises,
    mode,
    setMode: (next) => change({ mode: next }),
    chosen,
    counts,
    canAdd: (kind) => room.get(kind) > 0 && KIND_SIZE[kind] <= pointsLeft,
    /** If some exercises don't fit any more because a test can't have more questions */
    isAtLimit:
      pointsLeft < 0 || KIND_ORDER.some((kind) => room.get(kind) > 0 && KIND_SIZE[kind] > pointsLeft),
    /** If exercises of this kind can't be added because there are enough of them for a whole test */
    isKindFull: (kind) => room.get(kind) === 0,
    isChosen: (id) => chosenIds.has(id),
    isUsed: (id) => usedIds.has(id),
    add: (page) => setChosen([...chosen, page]),
    remove: (id) => setChosen(chosen.filter((page) => page.id !== id)),
    /** Adds up to `count` random exercises of `pages`, and returns them. */
    addRandom: (pages, count) => {
      const free = pages.filter(({ id }) => !chosenIds.has(id));
      const picked = pickRandom(free, usedIds, count, room, pointsLeft);
      setChosen([...chosen, ...picked]);
      return picked;
    },
    /** Adds what is missing for a whole test. */
    fill: () => setChosen([...chosen, ...fillTest(exercises, usedIds, chosen)]),
    hasRoom: [...room.values()].some((count) => count > 0),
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
            removeNewTest().catch(console.error);
            return createChosenTest(chosen, minutes);
          }
        : null,
  };
}

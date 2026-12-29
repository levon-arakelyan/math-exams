import { useMemo } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { createTest, hasUnusedTest } from '../services/created-tests.js';
import { useUsedExercises } from './useUsedExercises.js';

/**
 * The tests made from the books, and `create`, which opens a new random one. It is null while the
 * questions load. `isUsedUp` tells that too few unused exercises are left, so that the new test also has
 * some of those in the other tests.
 */
export function useTestCreation() {
  const navigate = useNavigate();
  const { questions, tests, usedIds, error } = useUsedExercises();
  const isReady = Boolean(questions && usedIds);
  const isUsedUp = useMemo(
    () => isReady && !hasUnusedTest(questions, usedIds),
    [isReady, questions, usedIds],
  );

  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(
      generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: createTest(questions, usedIds) }),
    );
  return {
    tests,
    hasFailed: Boolean(error),
    isUsedUp,
    create: isReady ? create : null,
  };
}

import { useMemo } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { canCreateTest, createTest, decodeTest } from '../services/created-tests.js';
import { questionLoader } from '../storage/bank.js';
import { useCreatedTests } from './useCreatedTests.js';
import { useLoaded } from './useLoaded.js';

const { dataDir } = findExam(MIASNAKAN_ID);

/**
 * The tests made from the books, and `create`, which opens a new one without their exercises. It is
 * null while it isn't possible. `isUsedUp` tells that too few unused exercises are left.
 */
export function useTestCreation() {
  const navigate = useNavigate();
  const tests = useCreatedTests();
  const { data: questions, error } = useLoaded(questionLoader, dataDir);
  const usedIds = useMemo(() => tests && new Set(tests.flatMap(({ id }) => decodeTest(id))), [tests]);
  const isReady = Boolean(questions && usedIds);
  const canCreate = useMemo(
    () => isReady && canCreateTest(questions, usedIds),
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
    isUsedUp: isReady && !canCreate,
    create: canCreate ? create : null,
  };
}

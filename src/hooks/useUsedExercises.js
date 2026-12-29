import { useMemo } from 'react';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { decodeTest } from '../services/created-tests.js';
import { questionLoader } from '../storage/bank.js';
import { useCreatedTests } from './useCreatedTests.js';
import { useLoaded } from './useLoaded.js';

const { dataDir } = findExam(MIASNAKAN_ID);

/**
 * The questions of the books, the tests made from them in this browser, and the IDs of the exercises in
 * these tests (`usedIds`). Each is undefined while it loads.
 */
export function useUsedExercises() {
  const tests = useCreatedTests();
  const { data: questions, error } = useLoaded(questionLoader, dataDir);
  const usedIds = useMemo(
    () => tests && new Set(tests.flatMap(({ id }) => decodeTest(id).ids)),
    [tests],
  );
  return { questions, tests, usedIds, error };
}

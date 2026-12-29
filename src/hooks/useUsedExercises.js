import { useMemo } from 'react';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { getUsedIds } from '../services/created-tests.js';
import { questionLoader } from '../storage/bank.js';
import { useCreatedTests } from './useCreatedTests.js';
import { useLoaded } from './useLoaded.js';

const { dataDir } = findExam(MIASNAKAN_ID);

/**
 * The questions of the books, the tests made from them in this browser, and the IDs of the exercises that
 * are in these tests or repeat their questions (`usedIds`). Each is undefined while it loads.
 */
export function useUsedExercises() {
  const tests = useCreatedTests();
  const { data: questions, error } = useLoaded(questionLoader, dataDir);
  const usedIds = useMemo(
    () => tests && questions && getUsedIds(questions, tests),
    [tests, questions],
  );
  return { questions, tests, usedIds, error };
}

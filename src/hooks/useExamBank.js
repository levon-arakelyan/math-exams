import { useMemo } from 'react';
import { getExamItems, getUsedExamIds } from '../services/exam-tests.js';
import { questionLoader } from '../storage/bank.js';
import { examTestLists } from '../storage/created-tests.js';
import { useCreatedTests } from './useCreatedTests.js';
import { useLoaded } from './useLoaded.js';
import { useProgress } from './useProgress.jsx';

/**
 * What new tests of SAT or ACT are made from: { exam, items, tests, usedIds, progress, error }. `items`
 * are from getExamItems, `tests` were made in this browser, and `usedIds` are their questions. Each of
 * these is undefined while it loads. `progress` has the answers in the question bank.
 */
export function useExamBank(exam) {
  const tests = useCreatedTests(examTestLists[exam.id]);
  const { progress } = useProgress();
  const { data: questions, error } = useLoaded(questionLoader, exam.dataDir);
  const items = useMemo(() => questions && getExamItems(exam.id, questions), [questions, exam]);
  const usedIds = useMemo(() => tests && getUsedExamIds(exam.id, tests), [tests, exam]);
  return { exam, items, tests, usedIds, progress, error };
}

import { useMemo } from 'react';
import { findAnyExam } from '../config/all-exams.js';
import { ATESTAVORUM_ID } from '../config/atestavorum.js';
import { getPaperItems, getUsedPaperIds } from '../services/atestavorum-created.js';
import { getExamTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { createdPapers } from '../storage/created-tests.js';
import { useCreatedTests } from './useCreatedTests.js';
import { useLoaded } from './useLoaded.js';

/**
 * The questions for new tests for teachers (`items`, see getPaperItems), the tests that were made of
 * them in this browser, and the IDs of the questions in these tests. Each is undefined while it loads.
 */
export function usePaperBank() {
  const exam = findAnyExam(ATESTAVORUM_ID);
  const tests = useCreatedTests(createdPapers);
  const { data: questions, error } = useLoaded(questionLoader, exam.dataDir);
  const items = useMemo(
    () => questions && getPaperItems(questions, getExamTopics(exam)),
    [questions, exam],
  );
  const usedIds = useMemo(() => tests && getUsedPaperIds(tests), [tests]);
  return { items, tests, usedIds, error };
}

import { useMemo } from 'react';
import { buildExamTest } from '../services/exam-tests.js';
import { questionLoader } from '../storage/bank.js';
import { useLoaded } from './useLoaded.js';

/**
 * A test of SAT or ACT by its code: { test, error }. `test` is from buildExamTest: undefined while the
 * questions load, and null if there is no such test.
 */
export function useExamTest(exam, code) {
  const { data: questions, error } = useLoaded(questionLoader, exam.dataDir);
  const test = useMemo(
    () => questions && buildExamTest(questions, exam.id, code),
    [questions, exam, code],
  );
  return { test, error };
}

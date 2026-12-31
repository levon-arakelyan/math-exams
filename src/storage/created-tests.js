import { getSessionId } from '../config/atestavorum.js';
import { BROWSER_DB } from '../config/constants.js';
import { getExamSessionId } from '../config/exam-tests.js';
import { createTestList } from './created-list.js';

const { CREATED_TESTS, CREATED_PAPERS, CREATED_SAT, CREATED_ACT } = BROWSER_DB.KEYS;

/** The tests of Միասնական that are made from the books */
export const createdTests = createTestList(CREATED_TESTS, (id) => id);
export const {
  get: getCreatedTests,
  add: addCreatedTest,
  remove: removeCreatedTest,
  subscribe: subscribeToCreatedTests,
} = createdTests;

/** The tests for teachers that are made from the question bank */
export const createdPapers = createTestList(CREATED_PAPERS, getSessionId);

const createExamList = (examId, key) =>
  createTestList(key, (testId) => getExamSessionId(examId, testId));

/** The tests of SAT and ACT by the ID of the exam */
export const examTestLists = {
  sat: createExamList('sat', CREATED_SAT),
  act: createExamList('act', CREATED_ACT),
};

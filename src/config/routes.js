/**
 * Addresses of the pages: /sat, /tests, /tests/2026-june-1, /topics, /topics/circles, and /sat/circles, which opens an
 * exam with only the questions about this topic. The tests for teachers are in /atestavorum.
 */
export const ROUTES = {
  TESTS: '/tests',
  TEST: '/tests/:testId',
  ATESTAVORUM: '/atestavorum',
  ATESTAVORUM_TEST: '/atestavorum/:testId',
  TOPICS: '/topics',
  LESSON: '/topics/:topicId',
  EXAM: '/:examId',
  EXAM_TOPIC: '/:examId/:topicId',
};

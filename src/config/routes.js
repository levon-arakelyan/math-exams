/**
 * Addresses of the pages: /sat, /tests, /tests/2026-june-1, /topics, /topics/circles, and /sat/circles, which opens an
 * exam with only the questions about this topic.
 */
export const ROUTES = {
  TESTS: '/tests',
  TEST: '/tests/:testId',
  TOPICS: '/topics',
  LESSON: '/topics/:topicId',
  EXAM: '/:examId',
  EXAM_TOPIC: '/:examId/:topicId',
};

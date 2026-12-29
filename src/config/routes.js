/**
 * Addresses of the pages. An exam has a page with links to its parts (/sat), and a page for each
 * part: /sat/questions, /miasnakan/tests and /miasnakan/tests/2026-june-1, /sat/topics and
 * /sat/topics/circles. /sat/questions/circles opens only the questions about this topic.
 */
export const ROUTES = {
  EXAM: '/:examId',
  QUESTIONS: '/:examId/questions',
  TOPIC_QUESTIONS: '/:examId/questions/:topicId',
  TESTS: '/:examId/tests',
  TEST: '/:examId/tests/:testId',
  TOPICS: '/:examId/topics',
  LESSON: '/:examId/topics/:topicId',
  /** Only for admins. Its exam has another name, so that the links of the exam are not shown. */
  ADMIN: '/admin',
  ADMIN_EXAM: '/admin/:adminExamId',
  ADMIN_QUESTIONS: '/admin/:adminExamId/questions',
  ADMIN_LESSON: '/admin/:adminExamId/topics/:topicId',
};

/** The pages with the new design, which has a header of its own, in the exams with a `startPlace` */
export const OWN_HEADER_ROUTES = [
  ROUTES.QUESTIONS,
  ROUTES.TESTS,
  ROUTES.TEST,
  ROUTES.TOPICS,
  ROUTES.LESSON,
];

/** Addresses from before the parts of an exam had their own. They open the new ones. */
export const OLD_ROUTES = {
  TESTS: '/tests',
  TEST: '/tests/:testId',
  TOPICS: '/topics',
  LESSON: '/topics/:topicId',
  EXAM_LESSON: '/topics/:examId/:topicId',
  /** /sat/circles or /atestavorum/2024 */
  EXAM_PAGE: '/:examId/:pageId',
};

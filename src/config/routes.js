/**
 * Addresses of the pages. An exam (/sat) opens its first part. Each part has its own address:
 * /sat/questions, /miasnakan/tests and /miasnakan/tests/2026-june-1, /sat/topics and
 * /sat/topics/circles. /sat/questions/circles opens only the questions about this topic.
 */
export const ROUTES = {
  EXAM: '/:examId',
  QUESTIONS: '/:examId/questions',
  TOPIC_QUESTIONS: '/:examId/questions/:topicId',
  TESTS: '/:examId/tests',
  /** The questions of a new test are chosen here. */
  NEW_TEST: '/:examId/tests/new',
  TEST: '/:examId/tests/:testId',
  TOPICS: '/:examId/topics',
  LESSON: '/:examId/topics/:topicId',
  /** The books to download, for all exams */
  LIBRARY: '/library',
  /** Only for teachers: all students, and the results of one */
  STUDENTS: '/students',
  STUDENT: '/students/:studentId',
  /** Only for teachers: what people wrote with the feedback button */
  MESSAGES: '/messages',
  /**
   * Only for admins. The page is turned off for now: router.jsx doesn't have these addresses. Its exam
   * has another name, so that the links of the exam are not shown.
   */
  ADMIN: '/admin',
  ADMIN_EXAM: '/admin/:adminExamId',
  ADMIN_QUESTIONS: '/admin/:adminExamId/questions',
  ADMIN_LESSON: '/admin/:adminExamId/topics/:topicId',
};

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

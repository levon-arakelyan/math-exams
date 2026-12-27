import { generatePath, matchPath, Navigate, useLocation } from 'react-router';
import { ALL_EXAMS, findAnyExam } from '../config/all-exams.js';
import { ATESTAVORUM_ID, findAtestavorumTest } from '../config/atestavorum.js';
import { DEFAULT_EXAM, MIASNAKAN_ID } from '../config/exams.js';
import { OLD_ROUTES, ROUTES } from '../config/routes.js';
import { findExamTopic } from '../services/topic-list.js';
import { DefaultPage } from './DefaultPage.jsx';

/** The new address of an old one, or null. */
function findNewAddress(path) {
  const match = (route) => matchPath(route, path)?.params;
  if (match(OLD_ROUTES.TESTS)) return generatePath(ROUTES.TESTS, { examId: MIASNAKAN_ID });
  if (match(OLD_ROUTES.TOPICS)) return generatePath(ROUTES.TOPICS, { examId: DEFAULT_EXAM.id });

  const test = match(OLD_ROUTES.TEST);
  if (test) return generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, ...test });

  const examLesson = match(OLD_ROUTES.EXAM_LESSON);
  if (examLesson) return generatePath(ROUTES.LESSON, examLesson);

  // One lesson was for all exams: the first exam that has it is opened.
  const lesson = match(OLD_ROUTES.LESSON);
  if (lesson) {
    const { topicId } = lesson;
    const exam = findAnyExam(topicId) ?? ALL_EXAMS.find((other) => findExamTopic(other, topicId));
    if (!exam) return generatePath(ROUTES.TOPICS, { examId: DEFAULT_EXAM.id });
    if (exam.id === topicId) return generatePath(ROUTES.TOPICS, { examId: exam.id });
    return generatePath(ROUTES.LESSON, { examId: exam.id, topicId });
  }

  const { examId, pageId } = match(OLD_ROUTES.EXAM_PAGE);
  const exam = findAnyExam(examId);
  if (examId === ATESTAVORUM_ID && findAtestavorumTest(pageId)) {
    return generatePath(ROUTES.TEST, { examId, testId: pageId });
  }
  if (exam && findExamTopic(exam, pageId)) {
    return generatePath(ROUTES.TOPIC_QUESTIONS, { examId, topicId: pageId });
  }
  // The topic was replaced since then.
  if (exam) return generatePath(ROUTES.TOPICS, { examId });
  return null;
}

/** Links and bookmarks from before still work. */
export function OldAddressPage() {
  const address = findNewAddress(useLocation().pathname);
  return address ? <Navigate to={address} replace /> : <DefaultPage />;
}

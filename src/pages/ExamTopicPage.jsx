import { useEffect } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import { findAnyExam } from '../config/all-exams.js';
import { findExam } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { NO_FILTERS } from '../services/filters.js';
import { findExamTopic } from '../services/topic-list.js';
import { DefaultPage } from './DefaultPage.jsx';

export function ExamTopicPage() {
  const { examId, topicId } = useParams();
  return findExam(examId) ? <TopicChooser examId={examId} topicId={topicId} /> : <DefaultPage />;
}

/**
 * Chooses a topic of the exam and its category in the filters, then opens the question bank at its
 * own address. The topic is applied once: going back to the exam later must not undo changes to the
 * filters.
 */
function TopicChooser({ examId, topicId }) {
  const navigate = useNavigate();
  const { setFilters } = useExamSession(examId);

  useEffect(() => {
    const topic = findExamTopic(findAnyExam(examId), topicId);
    if (topic) setFilters({ ...NO_FILTERS, category: topic.category, topicId });
    navigate(generatePath(ROUTES.QUESTIONS, { examId }), { replace: true });
  }, [examId, topicId]);

  return null;
}

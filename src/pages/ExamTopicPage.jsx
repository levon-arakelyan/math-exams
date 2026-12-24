import { useEffect } from 'react';
import { generatePath, useNavigate, useParams } from 'react-router';
import { findExam } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { findTopic } from '../config/topics.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { NO_FILTERS } from '../services/filters.js';
import { DefaultPage } from './DefaultPage.jsx';

export function ExamTopicPage() {
  const { examId, topicId } = useParams();
  return findExam(examId) ? <TopicChooser examId={examId} topicId={topicId} /> : <DefaultPage />;
}

/**
 * Shows only the questions about a topic, then opens the exam at its own address. The topic is
 * applied once: going back to the exam later must not undo changes to the filters.
 */
function TopicChooser({ examId, topicId }) {
  const navigate = useNavigate();
  const { setFilters } = useExamSession(examId);

  useEffect(() => {
    if (findTopic(topicId)) setFilters({ ...NO_FILTERS, topicId });
    navigate(generatePath(ROUTES.EXAM, { examId }), { replace: true });
  }, [examId, topicId]);

  return null;
}

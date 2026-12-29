import { generatePath, Navigate, useParams } from 'react-router';
import { findAnyExam, SECTION_ROUTES } from '../config/all-exams.js';
import { DefaultPage } from './DefaultPage.jsx';

/** An exam has no page of its own: its address opens its first part. */
export function ExamStartPage() {
  const exam = findAnyExam(useParams().examId);
  if (!exam) return <DefaultPage />;
  const [first] = exam.sections;
  return <Navigate to={generatePath(SECTION_ROUTES[first], { examId: exam.id })} replace />;
}

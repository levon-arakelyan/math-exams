import { generatePath, Navigate, useParams } from 'react-router';
import { findAnyExam } from '../config/all-exams.js';
import { DEFAULT_EXAM } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';

/** Unknown addresses open their exam, or the first one. */
export function DefaultPage() {
  const { id } = findAnyExam(useParams().examId) ?? DEFAULT_EXAM;
  return <Navigate to={generatePath(ROUTES.EXAM, { examId: id })} replace />;
}

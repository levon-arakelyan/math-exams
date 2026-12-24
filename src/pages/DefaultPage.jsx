import { generatePath, Navigate } from 'react-router';
import { DEFAULT_EXAM } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';

/** Unknown addresses open the first exam. */
export const DefaultPage = () => (
  <Navigate to={generatePath(ROUTES.EXAM, { examId: DEFAULT_EXAM.id })} replace />
);

import { useParams } from 'react-router';
import { DefaultPage } from './DefaultPage.jsx';

/** Exams can have different pages at the same address. `pages` holds them by the ID of the exam. */
export const ExamSwitch = ({ pages, fallback = <DefaultPage /> }) =>
  pages[useParams().examId] ?? fallback;

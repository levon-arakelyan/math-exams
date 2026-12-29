import { createPortal } from 'react-dom';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { TestAnswers } from './TestAnswers.jsx';
import { TestExercise } from './TestExercise.jsx';

/**
 * A printed test for teachers: its name and the questions one after another, and then the answers if
 * they are in `options` (TEST_PDF_OPTION).
 */
export function AtestavorumSheet({ ref, name, pages, answers, options }) {
  const numbers = pages.flatMap(({ questions }) => questions.map(({ number }) => number));
  return createPortal(
    <div ref={ref} className="sheet test-sheet is-flowing" lang={ATESTAVORUM.LANGUAGE}>
      <h1>{name}</h1>
      {pages.map((page) => (
        <TestExercise key={page.id} page={page} hasAnswerLines />
      ))}
      {options[TEST_PDF_OPTION.ANSWERS] && (
        <TestAnswers name={name} keys={numbers} answers={answers} />
      )}
    </div>,
    document.body,
  );
}

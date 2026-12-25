import { answersToTex } from '../services/answer-checker.js';
import { isTyped } from '../services/filters.js';
import { FormulaList } from './Formula.jsx';

/** The letter of the correct option, or all accepted typed answers. */
export function CorrectAnswer({ question, separator }) {
  if (!isTyped(question)) return question.correctAnswer;
  return <FormulaList formulas={answersToTex(question.correctAnswer)} separator={separator} />;
}

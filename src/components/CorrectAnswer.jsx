import { useTranslation } from 'react-i18next';
import { DECIMAL_SEPARATOR } from '../config/constants.js';
import { answersToTex } from '../services/answer-checker.js';
import { isTyped } from '../services/filters.js';
import { FormulaList } from './Formula.jsx';

/** The letter of the correct option, or all accepted typed answers. */
export function CorrectAnswer({ question, separator }) {
  const { i18n } = useTranslation();
  if (!isTyped(question)) return question.correctAnswer;
  const formulas = answersToTex(question.correctAnswer, DECIMAL_SEPARATOR[i18n.language]);
  return <FormulaList formulas={formulas} separator={separator} />;
}

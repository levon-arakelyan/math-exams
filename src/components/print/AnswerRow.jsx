import { useTranslation } from 'react-i18next';
import { answersToTex } from '../../services/answer-checker.js';
import { isTyped } from '../../services/filters.js';
import { FormulaList } from '../Formula.jsx';

/** The answers of a page. Missing ones get dashes up to `answerCount`. */
export function AnswerRow({ number, questions, answerCount = questions.length }) {
  const { t } = useTranslation();
  return (
    <tr>
      <th scope="row">{number}</th>
      {questions.map((question) => (
        <td key={question.id}>
          {isTyped(question) ? (
            <FormulaList
              formulas={answersToTex(question.correctAnswer)}
              separator={t('print.answerSeparator')}
            />
          ) : (
            question.correctAnswer
          )}
        </td>
      ))}
      {Array.from({ length: answerCount - questions.length }, (_, i) => (
        <td key={i}>{t('print.noQuestion')}</td>
      ))}
    </tr>
  );
}

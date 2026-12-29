import { useTranslation } from 'react-i18next';
import { getQuestionNumber } from '../../services/exercises.js';
import { CorrectAnswer } from '../CorrectAnswer.jsx';

/** How many columns the answers need. Hidden questions also have one. */
export const getAnswerCount = (questions) =>
  Math.max(...questions.map((question, i) => getQuestionNumber(question, i)));

/** The answers of a page, each in the column of its number. Missing ones get dashes up to `answerCount`. */
export function AnswerRow({ number, questions, answerCount = getAnswerCount(questions) }) {
  const { t } = useTranslation();
  return (
    <tr>
      <th scope="row">{number}</th>
      {Array.from({ length: answerCount }, (_, column) => {
        const question = questions.find((item, i) => getQuestionNumber(item, i) === column + 1);
        return (
          <td key={column}>
            {question ? (
              <CorrectAnswer question={question} separator={t('print.answerSeparator')} />
            ) : (
              t('print.noQuestion')
            )}
          </td>
        );
      })}
    </tr>
  );
}

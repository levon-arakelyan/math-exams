import { useTranslation } from 'react-i18next';
import { CorrectAnswer } from '../CorrectAnswer.jsx';

/** The answers of a page. Missing ones get dashes up to `answerCount`. */
export function AnswerRow({ number, questions, answerCount = questions.length }) {
  const { t } = useTranslation();
  return (
    <tr>
      <th scope="row">{number}</th>
      {questions.map((question) => (
        <td key={question.id}>
          <CorrectAnswer question={question} separator={t('print.answerSeparator')} />
        </td>
      ))}
      {Array.from({ length: answerCount - questions.length }, (_, i) => (
        <td key={i}>{t('print.noQuestion')}</td>
      ))}
    </tr>
  );
}

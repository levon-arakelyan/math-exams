import { useTranslation } from 'react-i18next';
import { EXERCISE } from '../../config/constants.js';
import { BLANK, QUESTION_TYPE } from '../../config/tests.js';
import { isWrittenWrong } from '../../services/test-blank.js';
import { getAnswerStatus } from '../../services/test-score.js';
import { Choices } from '../Choices.jsx';
import { Markup } from '../Markup.jsx';
import { formatAnswer } from './formatAnswer.js';

/** The options of a question and its given and correct answers, which both have the keys of the blank. */
export function QuestionResult({ question, given, answers }) {
  const { t } = useTranslation();
  const { type, keys } = question;

  if (type === QUESTION_TYPE.STATEMENTS) {
    return question.options.map(({ letter, content }, i) => {
      const key = keys[i];
      return (
        <div key={key} className="statement-result">
          <span className="letter">{letter}</span>
          <Markup source={content} figures={question.figures} />
          <p className={`answer-result is-${getAnswerStatus(given[key], answers[key])}`}>
            {t('tests.yourAnswer', { answer: formatAnswer(t, given[key]) })}
            <strong>{t('tests.correctAnswer', { answer: formatAnswer(t, answers[key]) })}</strong>
          </p>
        </div>
      );
    });
  }
  const [key] = keys;
  const isWrong = type === QUESTION_TYPE.SHORT && isWrittenWrong(given[key]);
  const answer = isWrong
    ? t('tests.writtenWrong', {
        answer: given[key].replaceAll(BLANK.EMPTY_DIGIT, BLANK.EMPTY_BOX),
      })
    : formatAnswer(t, given[key]);
  return (
    <>
      {type === QUESTION_TYPE.CHOICE && (
        <Choices
          question={question}
          answer={given[key]}
          correct={answers[key]}
          columns={EXERCISE.OPTION_COLUMNS}
        />
      )}
      <p className={`answer-result is-${getAnswerStatus(given[key], answers[key])}`}>
        {t('tests.yourAnswer', { answer })}
        <strong>{t('tests.correctAnswer', { answer: formatAnswer(t, answers[key]) })}</strong>
      </p>
    </>
  );
}

import { PRINT } from '../../config/constants.js';
import { QuestionBody } from './QuestionBody.jsx';

const isShort = ({ content }) =>
  content.split('\n').every((line) => line.length <= PRINT.SHORT_OPTION_LENGTH);

export function QuestionBox({ number, question, children }) {
  return (
    <article className="sheet-question">
      <span className="sheet-number">{number}</span>
      <QuestionBody question={question} optionsClass={question.options.every(isShort) ? 'is-short' : ''}>
        {children}
      </QuestionBody>
    </article>
  );
}

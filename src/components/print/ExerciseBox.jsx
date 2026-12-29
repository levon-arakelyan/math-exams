import { useLayoutEffect, useRef } from 'react';
import { PRINT } from '../../config/constants.js';
import { getQuestionNumber } from '../../services/exercises.js';
import { Markup } from '../Markup.jsx';
import { QuestionBody } from './QuestionBody.jsx';

/** The shared condition once, then the questions, each with its options in as few rows as fit. `children` go below. */
export function ExerciseBox({ number, exercise, questions, children }) {
  return (
    <article className="sheet-question">
      <span className="sheet-number">{number}</span>
      <div className="sheet-body">
        <div className="condition">
          <Markup source={exercise.condition} figures={exercise.figures} />
        </div>
        {questions.map((question, i) => (
          <div key={question.id} className="sheet-exercise-question">
            <span className="exercise-number">{getQuestionNumber(question, i)}.</span>
            <FittedQuestion question={question} />
          </div>
        ))}
        {children}
      </div>
    </article>
  );
}

/** Formulas also hold an invisible copy for screen readers, which doesn't count. */
function getPrintedLength(node) {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('.katex-mathml').forEach((hidden) => hidden.remove());
  return copy.textContent.length;
}

function FittedQuestion({ question }) {
  const optionsRef = useRef(null);
  useLayoutEffect(() => {
    const options = optionsRef.current;
    if (!options) return;
    const longest = Math.max(...[...options.querySelectorAll('.content')].map(getPrintedLength));
    const { columns } = PRINT.EXERCISE_OPTION_COLUMNS.find(({ maxLength }) => longest <= maxLength);
    options.style.setProperty('--columns', columns);
  }, [question]);
  return <QuestionBody question={question} optionsClass="is-fitted" optionsRef={optionsRef} />;
}

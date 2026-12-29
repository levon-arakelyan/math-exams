import { EXERCISE } from '../../config/constants.js';
import { Markup } from '../Markup.jsx';
import { AnswerArea } from './AnswerArea.jsx';

/** One question of an exercise, with `label` on its left and `children` below the answer. */
export function ExerciseQuestion({ question, label, children }) {
  return (
    <section id={question.id} className="exercise-question">
      <span className="exercise-number">{label}</span>
      <div className="exercise-body">
        <Markup source={question.question} figures={question.figures} />
        <AnswerArea question={question} optionColumns={EXERCISE.OPTION_COLUMNS} />
        {children}
      </div>
    </section>
  );
}

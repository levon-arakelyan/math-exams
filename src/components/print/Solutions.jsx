import { getQuestionNumber } from '../../services/exercises.js';
import { Explanation } from '../Explanation.jsx';

/** The solutions of a page. Those of an exercise are numbered like its questions. */
export const Solutions = ({ questions, isExercise }) =>
  questions.map((question, i) => (
    <div key={question.id} className="sheet-solution">
      {isExercise && <span className="exercise-number">{getQuestionNumber(question, i)}.</span>}
      <Explanation question={question} />
    </div>
  ));

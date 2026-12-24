import { EXERCISE } from '../../config/constants.js';
import { getSkill } from '../../config/taxonomy.js';
import { Markup } from '../Markup.jsx';
import { AnswerArea } from './AnswerArea.jsx';
import { CardMeta } from './CardMeta.jsx';

/** An exercise: its shared condition, then all its questions, each with its own answer. */
export function ExerciseCard({ exercise, questions }) {
  const [{ skill, difficulty }] = questions;
  return (
    <article className="card is-exercise">
      <header className="card-head">
        <h2>{getSkill(skill).name}</h2>
        <CardMeta id={exercise.id} difficultyId={difficulty} />
      </header>
      <div className="condition">
        <Markup source={exercise.condition} figures={exercise.figures} />
      </div>
      {questions.map((question, i) => (
        <section key={question.id} className="exercise-question">
          <span className="exercise-number">{i + 1}.</span>
          <div className="exercise-body">
            <Markup source={question.question} figures={question.figures} />
            <AnswerArea question={question} optionColumns={EXERCISE.OPTION_COLUMNS} />
          </div>
        </section>
      ))}
    </article>
  );
}

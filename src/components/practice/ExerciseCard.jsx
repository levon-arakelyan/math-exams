import { useTranslation } from 'react-i18next';
import { EXERCISE } from '../../config/constants.js';
import { getSkill } from '../../config/taxonomy.js';
import { Markup } from '../Markup.jsx';
import { AnswerArea } from './AnswerArea.jsx';

/** An exercise: its shared condition, then all its questions, each with its own answer. */
export function ExerciseCard({ exercise, questions }) {
  const { t } = useTranslation();
  const [{ skill }] = questions;
  return (
    <article className="card is-exercise">
      <header className="card-head">
        <h2>{getSkill(skill).name}</h2>
        <span className="card-id">{t('practice.idLabel', { id: exercise.id })}</span>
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

import { useTranslation } from 'react-i18next';
import { getSkill } from '../../config/taxonomy.js';
import { Condition } from './Condition.jsx';
import { ExerciseQuestion } from './ExerciseQuestion.jsx';

/**
 * An exercise: its shared condition, if any, then its questions, each with its own answer. Questions
 * from the tests for teachers have the year of the test and their numbers in it.
 */
export function ExerciseCard({ exercise, questions }) {
  const { t } = useTranslation();
  const [{ skill }] = questions;
  return (
    <article className="card is-exercise">
      <header className="card-head">
        <h2>{exercise.year ? t('atestavorum.name', exercise) : getSkill(skill).name}</h2>
        {!exercise.year && (
          <span className="card-id">{t('practice.idLabel', { id: exercise.id })}</span>
        )}
      </header>
      {exercise.condition && <Condition exercise={exercise} />}
      {questions.map((question, i) => (
        <ExerciseQuestion
          key={question.id}
          question={question}
          label={`${question.number ?? i + 1}.`}
        />
      ))}
    </article>
  );
}

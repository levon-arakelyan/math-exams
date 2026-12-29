import { useTranslation } from 'react-i18next';
import { getQuestionNumber } from '../../services/exercises.js';
import { CorrectAnswer } from '../CorrectAnswer.jsx';
import { Solutions } from './Solutions.jsx';

/** The correct answers and solutions right below a question or an exercise. */
export function QuestionExtras({ page: { exercise, questions }, hasAnswers, hasSolutions }) {
  const { t } = useTranslation();
  if (!hasAnswers && !hasSolutions) return null;
  const isExercise = Boolean(exercise);
  const count = questions.length;
  return (
    <div className="sheet-extras">
      {hasAnswers && (
        <p className={`sheet-correct-answers ${isExercise ? 'is-exercise' : ''}`}>
          <strong>{t('print.correctAnswer', { count })}</strong>
          {questions.map((question, i) => (
            <span key={question.id}>
              {isExercise && <strong>{getQuestionNumber(question, i)}. </strong>}
              <CorrectAnswer question={question} separator={t('print.answerSeparator')} />
            </span>
          ))}
        </p>
      )}
      {hasSolutions && (
        <>
          <h3>{t('print.solution', { count })}</h3>
          <Solutions questions={questions} isExercise={isExercise} />
        </>
      )}
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import { Markup } from '../Markup.jsx';

/** The text of the current page, an exercise or one question, with the options only as text. */
export function QuestionPanel({ page: { id, exercise, questions } }) {
  const { t } = useTranslation();
  return (
    <section key={id} className="blackboard-question" aria-label={t('blackboard.question')}>
      {exercise && (
        <div className="condition">
          <Markup source={exercise.condition} figures={exercise.figures} />
        </div>
      )}
      {questions.map((question, i) => (
        <div key={question.id} className="exercise-question">
          {exercise && <span className="exercise-number">{i + 1}.</span>}
          <div className="exercise-body">
            <Markup source={question.question} figures={question.figures} />
            {question.options.map(({ letter, content }) => (
              <div key={letter ?? content} className="blackboard-option">
                {letter && <span className="letter">{letter}</span>}
                <Markup source={content} figures={question.figures} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

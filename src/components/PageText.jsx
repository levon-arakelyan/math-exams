import { getQuestionNumber } from '../services/exercises.js';
import { Markup } from './Markup.jsx';

/**
 * The text of a page, an exercise or one question, with the options only as text. `renderAfter`
 * returns what follows a question, and `renderAnswer` what replaces its options. Questions of a test
 * have numbers of their own.
 */
export const PageText = ({ page: { exercise, questions }, renderAfter, renderAnswer }) => (
  <>
    {exercise && (
      <div className="condition">
        <Markup source={exercise.condition} figures={exercise.figures} />
      </div>
    )}
    {questions.map((question, i) => (
      <div key={question.id} className="exercise-question">
        {(exercise || question.number) && (
          <span className="exercise-number">{question.number ?? getQuestionNumber(question, i)}.</span>
        )}
        <div className="exercise-body">
          <Markup source={question.question} figures={question.figures} />
          {renderAnswer
            ? renderAnswer(question)
            : question.options.map(({ letter, content }) => (
                <div key={letter ?? content} className="text-option">
                  {letter && <span className="letter">{letter}</span>}
                  <Markup source={content} figures={question.figures} />
                </div>
              ))}
          {renderAfter?.(question)}
        </div>
      </div>
    ))}
  </>
);

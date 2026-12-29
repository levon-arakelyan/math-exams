import { useTranslation } from 'react-i18next';
import { Markup } from '../Markup.jsx';

/**
 * An exercise in the printed booklet of a test. `title` stands above it, if given. The condition of a
 * single question, if it has one, is next to its number. With `hasAnswerLines`, a question without
 * options has a line for the answer.
 */
export function TestExercise({ page: { exercise, questions }, title, hasAnswerLines = false }) {
  const { t } = useTranslation();
  const [first] = questions;
  const isSingle = questions.length === 1;
  const hasChoices = !isSingle && first.options.length > 0;
  const condition = exercise?.condition && (
    <Markup source={exercise.condition} figures={exercise.figures} />
  );
  return (
    <section className={hasChoices ? 'test-sheet-page has-choices' : 'test-sheet-page'}>
      {title && <h2>{title}</h2>}
      {!isSingle && (
        <div className="test-sheet-condition">
          <strong>
            {t('tests.cover.range', { from: first.number, to: questions.at(-1).number })}
          </strong>
          {condition}
        </div>
      )}
      {questions.map(({ id, number, question, figures, options }) => (
        <div key={id} className="test-sheet-question">
          <span className="test-sheet-number">{number}</span>
          <div>
            {isSingle && condition && <div className="test-sheet-condition">{condition}</div>}
            <Markup source={question} figures={figures} />
            {options.length > 0 && (
              <ol>
                {options.map(({ letter, content }) => (
                  <li key={letter}>
                    <span>{t('tests.cover.option', { letter })}</span>
                    <Markup source={content} figures={figures} />
                  </li>
                ))}
              </ol>
            )}
            {hasAnswerLines && options.length === 0 && (
              <p className="sheet-blank">
                {t('print.answerBlank')}
                <span className="sheet-line" />
              </p>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}

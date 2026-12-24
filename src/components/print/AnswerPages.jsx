import { useTranslation } from 'react-i18next';
import { PRINT } from '../../config/constants.js';
import { AnswerRow } from './AnswerRow.jsx';
import { ExerciseAnswers } from './ExerciseAnswers.jsx';

/** The answers, on pages of their own. A short list uses fewer columns, not short ones. */
export function AnswerPages({ pages }) {
  const { t } = useTranslation();
  const hasExercises = pages.some(({ exercise }) => exercise);
  const maxColumns = hasExercises ? PRINT.MAX_EXERCISE_ANSWER_COLUMNS : PRINT.MAX_ANSWER_COLUMNS;
  const columnCount = Math.min(maxColumns, Math.ceil(pages.length / PRINT.MIN_ANSWERS_PER_COLUMN));
  const style = { '--columns': columnCount, width: `calc(100% * ${columnCount} / ${maxColumns})` };
  const title = <h2>{t('print.answersTitle')}</h2>;
  const rows = pages.map(({ id, questions }, i) => ({ id, questions, number: i + 1 }));

  return (
    <section className="sheet-answers">
      {title}
      {hasExercises ? (
        <ExerciseAnswers rows={rows} title={title} columnCount={columnCount} style={style} />
      ) : (
        // One table that flows down each column is enough when it has no head.
        <div className="sheet-answer-columns" style={style}>
          <table>
            <tbody>
              {rows.map((row) => (
                <AnswerRow key={row.id} {...row} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { splitIntoPages } from '../../services/answer-columns.js';
import { AnswerRow, getAnswerCount } from './AnswerRow.jsx';

const heightOf = (node) => node.getBoundingClientRect().height;

/** Heights as printed, for splitIntoPages. */
function measure(sheet) {
  const table = sheet.querySelector('table');
  return {
    page: sheet.clientHeight,
    title: table.getBoundingClientRect().top - sheet.getBoundingClientRect().top,
    head: heightOf(table.tHead),
    rows: [...table.tBodies[0].rows].map(heightOf),
  };
}

/** The rows are first drawn on an invisible page to measure them, then split into columns. */
export function ExerciseAnswers({ rows, title, columnCount, style }) {
  const measuredRef = useRef(null);
  const [pages, setPages] = useState(null);

  useLayoutEffect(() => {
    if (measuredRef.current) setPages(splitIntoPages(rows, measure(measuredRef.current), columnCount));
  }, [rows, columnCount]);

  if (!pages) {
    return createPortal(
      <div ref={measuredRef} className="sheet is-measuring">
        <section className="sheet-answers">
          {title}
          <AnswerTable rows={rows} />
        </section>
      </div>,
      document.body,
    );
  }
  return pages.map((columns, i) => (
    <div key={i} className="sheet-answer-page" style={style}>
      {columns.map((column) => (
        <AnswerTable
          key={column[0].id}
          rows={column}
          answerCount={Math.max(...column.map(({ questions }) => getAnswerCount(questions)))}
        />
      ))}
    </div>
  ));
}

/** Numbers the questions of an exercise above their answers. */
function AnswerTable({ rows, answerCount }) {
  const { t } = useTranslation();
  return (
    <table className="is-exercises">
      <thead>
        <tr>
          <th scope="col">{t('print.exerciseColumn')}</th>
          {Array.from({ length: answerCount ?? 1 }, (_, i) => (
            <th key={i} scope="col">
              {i + 1}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <AnswerRow key={row.id} {...row} answerCount={answerCount} />
        ))}
      </tbody>
    </table>
  );
}

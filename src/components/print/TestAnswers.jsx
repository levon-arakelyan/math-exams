import { useTranslation } from 'react-i18next';
import { ANSWERS_PAGE } from '../../config/test-pdf.js';
import { formatAnswer } from '../tests/formatAnswer.js';

const { ROWS, COLUMNS } = ANSWERS_PAGE.TABLE;

const split = (items, size) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  );

/** The pages with the correct answers after a printed test. `keys` are those of `answers`, in order. */
export function TestAnswers({ name, keys, answers }) {
  const { t } = useTranslation();
  const pages = split(split(keys, ROWS), COLUMNS);
  return (
    <section className="test-sheet-plain sheet-answers">
      <h2>{t('tests.pdf.answersTitle', { name })}</h2>
      {pages.map((columns) => (
        <div
          key={columns[0][0]}
          className="sheet-answer-page"
          style={{ '--columns': columns.length }}
        >
          {columns.map((column) => (
            <table key={column[0]}>
              <tbody>
                {column.map((key) => (
                  <tr key={key}>
                    <th scope="row">{key}</th>
                    <td>{formatAnswer(t, answers[key])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      ))}
    </section>
  );
}

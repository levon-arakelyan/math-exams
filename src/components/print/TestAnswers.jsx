import { useTranslation } from 'react-i18next';
import { ANSWERS_PAGE } from '../../config/test-pdf.js';
import { formatAnswer } from '../tests/formatAnswer.js';

const { ROWS } = ANSWERS_PAGE.TABLE;

/** The page with the correct answers after a printed test. `keys` are those of `answers`, in order. */
export function TestAnswers({ name, keys, answers }) {
  const { t } = useTranslation();
  const columns = Array.from({ length: Math.ceil(keys.length / ROWS) }, (_, i) =>
    keys.slice(i * ROWS, (i + 1) * ROWS),
  );
  return (
    <section className="test-sheet-plain sheet-answers">
      <h2>{t('tests.pdf.answersTitle', { name })}</h2>
      <div className="sheet-answer-page" style={{ '--columns': columns.length }}>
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
    </section>
  );
}

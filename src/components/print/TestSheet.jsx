import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ANSWERS_PAGE, TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { TEST_LANGUAGE } from '../../config/tests.js';
import { ANSWER_KEYS, findSection } from '../../services/test-blank.js';
import { Markup } from '../Markup.jsx';
import { AnswerBlank } from '../tests/AnswerBlank.jsx';
import { formatAnswer } from '../tests/formatAnswer.js';

const { ROWS, COLUMNS } = ANSWERS_PAGE.TABLE;
const NO_MARKS = {};

/**
 * The printed booklet of a test made from the books. It looks like the real ones: a cover, and then
 * each exercise on a page of its own. `options` tell what is after them (TEST_PDF_OPTION).
 */
export function TestSheet({ ref, test, pages, answers, options }) {
  const getLevel = (page) => findSection(page.questions[0].number).level;
  return createPortal(
    <div ref={ref} className="sheet test-sheet" lang={TEST_LANGUAGE}>
      <Cover test={test} />
      {pages.map((page, i) => {
        const level = getLevel(page);
        const isFirst = i === 0 || getLevel(pages[i - 1]) !== level;
        return <Exercise key={page.id} page={page} level={isFirst ? level : null} />;
      })}
      {options[TEST_PDF_OPTION.BLANK] && (
        <div className="test-sheet-plain">
          <AnswerBlank marks={NO_MARKS} />
        </div>
      )}
      {options[TEST_PDF_OPTION.ANSWERS] && <Answers test={test} answers={answers} />}
    </div>,
    document.body,
  );
}

function Cover({ test }) {
  const { t } = useTranslation();
  const [advice, notChecked, reminder] = t('tests.instructions', { returnObjects: true });
  return (
    <section className="test-sheet-plain test-cover">
      <h1>{t('tests.cover.exam')}</h1>
      <p className="test-cover-source">{t('tests.cover.source')}</p>
      <p className="test-cover-subject">{t('tests.cover.subject')}</p>
      <p className="test-cover-test">{t('tests.cover.test', test)}</p>
      <dl>
        {['group', 'seat'].map((field) => (
          <div key={field}>
            <dt>{t(`tests.cover.${field}`)}</dt>
            <dd />
          </div>
        ))}
      </dl>
      <p className="test-cover-welcome">{t('tests.welcome')}</p>
      <div className="test-cover-text">
        <p>{advice}</p>
        <p>
          {t('tests.cover.draft')} <strong>{notChecked}</strong>
        </p>
        <p>{reminder}</p>
      </div>
      <p className="test-cover-wish">{t('tests.wish')}</p>
    </section>
  );
}

/** Statements are one question, so its number stands next to the condition. */
function Exercise({ page: { exercise, questions }, level }) {
  const { t } = useTranslation();
  const [first] = questions;
  const isSingle = questions.length === 1;
  const hasChoices = !isSingle && first.options.length > 0;
  const condition = <Markup source={exercise.condition} figures={exercise.figures} />;
  return (
    <section className={hasChoices ? 'test-sheet-page has-choices' : 'test-sheet-page'}>
      {level && <h2>{t(`tests.levels.${level}`)}</h2>}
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
            {isSingle && <div className="test-sheet-condition">{condition}</div>}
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
          </div>
        </div>
      ))}
    </section>
  );
}

function Answers({ test, answers }) {
  const { t } = useTranslation();
  const columns = Array.from({ length: COLUMNS }, (_, i) =>
    ANSWER_KEYS.slice(i * ROWS, (i + 1) * ROWS),
  );
  return (
    <section className="test-sheet-plain sheet-answers">
      <h2>{t('tests.pdf.answersTitle', { name: t('tests.created.name', test) })}</h2>
      <div className="sheet-answer-page" style={{ '--columns': COLUMNS }}>
        {columns.map((keys) => (
          <table key={keys[0]}>
            <tbody>
              {keys.map((key) => (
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

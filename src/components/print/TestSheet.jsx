import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { TEST_LANGUAGE } from '../../config/tests.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { getBlankSheets } from '../../services/blank-layout.js';
import { findSection } from '../../services/test-blank.js';
import { AnswerBlank } from '../tests/AnswerBlank.jsx';
import { TestAnswers } from './TestAnswers.jsx';
import { TestExercise } from './TestExercise.jsx';

const NO_MARKS = {};

/**
 * The printed booklet of a test without an original PDF. It looks like the real ones: a cover, and then
 * each exercise on a page of its own. `options` tell what is after them (TEST_PDF_OPTION).
 */
export function TestSheet({ ref, test, pages, blank, answers, options }) {
  const { t } = useTranslation();
  /** Only tests like the real ones have levels. */
  const getLevel = (page) => findSection(blank, page.questions[0].number).level;
  return createPortal(
    <div ref={ref} className="sheet test-sheet" lang={TEST_LANGUAGE}>
      <Cover test={test} />
      {pages.map((page, i) => {
        const level = getLevel(page);
        const isFirst = level && (i === 0 || getLevel(pages[i - 1]) !== level);
        return (
          <TestExercise key={page.id} page={page} title={isFirst && t(`tests.levels.${level}`)} />
        );
      })}
      {options[TEST_PDF_OPTION.BLANK] &&
        getBlankSheets(blank).map((sheet, i) => (
          <div key={i} className="test-sheet-plain">
            <AnswerBlank blank={blank} sheets={[sheet]} marks={NO_MARKS} />
          </div>
        ))}
      {options[TEST_PDF_OPTION.ANSWERS] && (
        <TestAnswers name={getTestDetails(t, test)} keys={blank.answerKeys} answers={answers} />
      )}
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
      <p className="test-cover-source">{t(`tests.cover.${test.isMock ? 'mock' : 'source'}`)}</p>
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

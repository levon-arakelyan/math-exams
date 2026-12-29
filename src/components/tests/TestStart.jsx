import { useTranslation } from 'react-i18next';
import { QUESTION_TYPE, SCORE, TEST_LANGUAGE } from '../../config/tests.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { getTestMinutes } from '../../services/created-tests.js';
import { REAL_BLANK } from '../../services/test-blank.js';
import { scoreTest } from '../../services/test-score.js';
import { TestFacts } from './TestFacts.jsx';
import { TestHead } from './TestHead.jsx';

/** "2 ընտրովի, 2 կարճ պատասխան և 1 պնդում", without the types that the test doesn't have */
function formatCorrections(t, corrections) {
  const { CHOICE, SHORT, STATEMENTS } = QUESTION_TYPE;
  const parts = [CHOICE, SHORT, STATEMENTS]
    .filter((type) => corrections[type] > 0)
    .map((type) => t(`tests.correctionCounts.${type}`, { number: corrections[type] }));
  return new Intl.ListFormat(TEST_LANGUAGE).format(parts);
}

/** What to know about a test. Rules about questions that it doesn't have are left out. */
function getRules(t, { blank, max, minutes }) {
  const { SHORT, STATEMENTS } = QUESTION_TYPE;
  const types = blank.sections.map(({ type }) => type);
  return [
    t('tests.rules.time', { minutes }),
    blank === REAL_BLANK
      ? t('tests.rules.score', { max, divisor: max / SCORE.SCALE_MAX })
      : t('tests.rules.otherScore', { max, scale: SCORE.SCALE_MAX }),
    t('tests.rules.tools'),
    t(types.includes(SHORT) ? 'tests.rules.finalWithShort' : 'tests.rules.final'),
    t('tests.rules.corrections', { corrections: formatCorrections(t, blank.corrections) }),
    types.includes(SHORT) && t('tests.rules.short'),
    types.includes(STATEMENTS) && t('tests.rules.statements'),
  ].filter(Boolean);
}

/** The first page of the booklet: what to know before the time starts. */
export function TestStart({ test, blank, listAddress, onStart }) {
  const { t } = useTranslation();
  const { max } = scoreTest(blank, {}, {});
  const minutes = getTestMinutes(test);
  const rules = getRules(t, { blank, max, minutes });
  return (
    <article className="test-intro">
      <div className="test-intro-main">
        <TestHead title={getTestDetails(t, test)} backTo={listAddress} />
        <div className="test-intro-text">
          <h3>{t('tests.welcome')}</h3>
          {t('tests.instructions', { returnObjects: true }).map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p className="test-intro-wish">{t('tests.wish')}</p>
          <h3>{t('tests.rulesTitle')}</h3>
          <ul>
            {rules.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
          {test.oldNumbers && <Numbering {...test} />}
        </div>
      </div>
      <aside className="test-intro-side">
        <TestFacts max={max} minutes={minutes} />
        <section className="test-intro-note">
          <h3>{t('tests.bookletNote.title')}</h3>
          <p>{t('tests.bookletNote.text')}</p>
        </section>
        <button type="button" className="button is-primary" onClick={onStart}>
          {t('tests.start')}
        </button>
      </aside>
    </article>
  );
}

/** For a booklet that was numbered differently from the blank */
function Numbering({ year, oldNumbers }) {
  const { t } = useTranslation();
  return (
    <>
      <h3>{t('tests.numbering.title')}</h3>
      <p>{t('tests.numbering.text', { year })}</p>
      <ul>
        {oldNumbers.map(({ printed, blank }) => (
          <li key={printed}>
            {t(`tests.numbering.${printed === blank ? 'same' : 'changed'}`, { printed, blank })}
          </li>
        ))}
      </ul>
      <p>{t('tests.numbering.note')}</p>
    </>
  );
}

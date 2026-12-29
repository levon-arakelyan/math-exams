import { useTranslation } from 'react-i18next';
import { CORRECTIONS, SCORE, TEST_TIME } from '../../config/tests.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { scoreTest } from '../../services/test-score.js';
import { TestHead } from './TestHead.jsx';

/** The first page of the booklet: what to know before the time starts. */
export function TestStart({ test, listAddress, onStart }) {
  const { t } = useTranslation();
  const { max } = scoreTest({}, {});
  const rules = t('tests.rules', {
    returnObjects: true,
    minutes: TEST_TIME.MINUTES,
    max,
    divisor: SCORE.PER_SCALE_POINT,
    ...CORRECTIONS,
  });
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
        <dl>
          <div>
            <dt>{t('tests.facts.time')}</dt>
            <dd>{t('tests.facts.minutes', { minutes: TEST_TIME.MINUTES })}</dd>
          </div>
          <div>
            <dt>{t('tests.facts.points')}</dt>
            <dd>{t('tests.facts.max', { max })}</dd>
          </div>
        </dl>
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

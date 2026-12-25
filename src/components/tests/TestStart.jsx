import { useTranslation } from 'react-i18next';
import { CORRECTIONS, SCORE, TEST_TIME } from '../../config/tests.js';
import { scoreTest } from '../../services/test-score.js';

/** The first page of the booklet: what to know before the time starts. */
export function TestStart({ name, onStart }) {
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
    <article className="test-start">
      <h2>{name}</h2>
      <h3>{t('tests.welcome')}</h3>
      {t('tests.instructions', { returnObjects: true }).map((text) => (
        <p key={text}>{text}</p>
      ))}
      <p className="test-wish">{t('tests.wish')}</p>
      <h3>{t('tests.rulesTitle')}</h3>
      <ul>
        {rules.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
      <button type="button" className="button is-primary" onClick={onStart}>
        {t('tests.start')}
      </button>
    </article>
  );
}

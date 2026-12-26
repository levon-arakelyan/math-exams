import { useTranslation } from 'react-i18next';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { TEST_TIME } from '../../config/tests.js';

/** What to know before the time starts */
export function AtestavorumStart({ name, onStart }) {
  const { t } = useTranslation();
  const rules = t('atestavorum.rules', {
    returnObjects: true,
    minutes: TEST_TIME.MINUTES,
    count: ATESTAVORUM.QUESTIONS,
  });
  return (
    <article className="test-start">
      <h2>{name}</h2>
      <h3>{t('atestavorum.rulesTitle')}</h3>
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

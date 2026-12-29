import { useTranslation } from 'react-i18next';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { SCORE, TEST_TIME } from '../../config/tests.js';
import { TestFacts } from '../tests/TestFacts.jsx';
import { TestHead } from '../tests/TestHead.jsx';

/** What to know before the time starts */
export function AtestavorumStart({ name, listAddress, onStart }) {
  const { t } = useTranslation();
  const rules = t('atestavorum.rules', {
    returnObjects: true,
    minutes: TEST_TIME.MINUTES,
    overtime: ATESTAVORUM.OVERTIME,
    count: ATESTAVORUM.QUESTIONS,
  });
  return (
    <article className="test-intro">
      <div className="test-intro-main">
        <TestHead title={name} backTo={listAddress} />
        <div className="test-intro-text">
          <h3>{t('atestavorum.rulesTitle')}</h3>
          <ul>
            {rules.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      </div>
      <aside className="test-intro-side">
        <TestFacts max={ATESTAVORUM.QUESTIONS * SCORE.RIGHT} />
        <button type="button" className="button is-primary" onClick={onStart}>
          {t('tests.start')}
        </button>
      </aside>
    </article>
  );
}

import { useTranslation } from 'react-i18next';
import { SCORE } from '../../config/tests.js';
import { TestFacts } from '../tests/TestFacts.jsx';
import { TestHead } from '../tests/TestHead.jsx';

/** What to know before the time starts. `timing` is from getPaperTiming. */
export function AtestavorumStart({ name, timing, listAddress, onStart }) {
  const { t } = useTranslation();
  const rules = [
    t(timing.overtime > 0 ? 'atestavorum.timeRule' : 'atestavorum.timeRuleWithoutOvertime', timing),
    ...t('atestavorum.rules', { returnObjects: true }),
  ];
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
        <TestFacts max={timing.count * SCORE.RIGHT} minutes={timing.minutes} />
        <button type="button" className="button is-primary" onClick={onStart}>
          {t('tests.start')}
        </button>
      </aside>
    </article>
  );
}

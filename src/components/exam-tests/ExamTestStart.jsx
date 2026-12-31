import { useTranslation } from 'react-i18next';
import { EXAM_TESTS } from '../../config/exam-tests.js';
import { TestHead } from '../tests/TestHead.jsx';
import { TestsFrame } from '../tests/TestsFrame.jsx';
import { ExamTestFacts } from './ExamTestFacts.jsx';

const sum = (numbers) => numbers.reduce((total, number) => total + number, 0);

/** What to know before the time starts. Without `onStart`, the saved attempt still loads. */
export function ExamTestStart({ exam, test, name, listAddress, onStart }) {
  const { t } = useTranslation();
  const { modules, easier } = test;
  const { hasReference } = EXAM_TESTS[exam.id];
  const count = sum(modules.map(({ questions }) => questions.length));
  const minutes = sum(modules.map((module) => module.minutes));
  const hasTyped = modules.some(({ questions }) =>
    questions.some(({ options }) => options.length === 0),
  );
  const rules = [
    modules.length > 1
      ? t('examTests.rules.modules', {
          modules: modules.length,
          count: modules[0].questions.length,
          minutes: modules[0].minutes,
        })
      : t('examTests.rules.time', { count, minutes }),
    modules.length > 1 && t('examTests.rules.noReturn'),
    easier && t('examTests.rules.adaptive'),
    t('examTests.rules.clock'),
    hasTyped && t('examTests.rules.typed'),
    t('examTests.rules.marks'),
    t(hasReference ? 'examTests.rules.toolsWithReference' : 'examTests.rules.tools'),
    t('examTests.rules.score'),
  ].filter(Boolean);
  return (
    <TestsFrame title={name} back={{ to: listAddress }} language={exam.language}>
      <article className="test-intro">
        <div className="test-intro-main">
          <TestHead title={name} backTo={listAddress} />
          <div className="test-intro-text">
            <h3>{t('examTests.rulesTitle')}</h3>
            <ul>
              {rules.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </div>
        </div>
        <aside className="test-intro-side">
          <ExamTestFacts count={count} minutes={minutes} />
          <button
            type="button"
            className="button is-primary"
            disabled={!onStart}
            onClick={onStart}
          >
            {t('tests.start')}
          </button>
        </aside>
      </article>
    </TestsFrame>
  );
}

import { useTranslation } from 'react-i18next';
import { getSessionModules } from '../../services/exam-session.js';
import { TestHead } from '../tests/TestHead.jsx';
import { TestsFrame } from '../tests/TestsFrame.jsx';
import { ExamTestFacts } from './ExamTestFacts.jsx';

/** Between two modules. The time of the next one starts with its button. */
export function ExamTestBreak({ exam, test, session, name, listAddress, onContinue }) {
  const { t } = useTranslation();
  const done = session.modules.length;
  const next = getSessionModules(test, session)[done];
  return (
    <TestsFrame title={name} back={{ to: listAddress }} language={exam.language}>
      <article className="test-intro">
        <div className="test-intro-main">
          <TestHead title={name} backTo={listAddress} />
          <div className="test-intro-text">
            <h3>{t('examTests.break.title', { number: done })}</h3>
            <p>{t('examTests.break.text', { number: done + 1 })}</p>
          </div>
        </div>
        <aside className="test-intro-side">
          <ExamTestFacts count={next.questions.length} minutes={next.minutes} />
          <button type="button" className="button is-primary" onClick={onContinue}>
            {t('examTests.break.continue', { number: done + 1 })}
          </button>
        </aside>
      </article>
    </TestsFrame>
  );
}

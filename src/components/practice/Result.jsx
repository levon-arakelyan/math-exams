import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { STATUS } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { CorrectAnswer } from '../CorrectAnswer.jsx';
import { Explanation } from '../Explanation.jsx';

/** How the answer went. The explanation is closed until the student asks for it. */
export function Result({ question, isCorrect, resultRef, textRef, onReset }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const toggle = () => {
    flushSync(() => setIsOpen(!isOpen));
    // Only as far as needed: nothing moves when the whole result is visible.
    resultRef.current.scrollIntoView({ block: 'nearest' });
  };

  return (
    <section ref={resultRef} className={`result ${isCorrect ? 'is-correct' : 'is-incorrect'}`}>
      <div className="result-head">
        <FontAwesomeIcon icon={ICONS.STATUS[isCorrect ? STATUS.CORRECT : STATUS.INCORRECT]} />
        <p ref={textRef} className="result-text" tabIndex={-1}>
          <strong>{t(isCorrect ? 'practice.correct' : 'practice.incorrect')}</strong>
          {!isCorrect && (
            <span>
              {' '}
              {t('practice.correctAnswerIs')}
              <CorrectAnswer question={question} separator=", " />
            </span>
          )}
        </p>
        <div className="result-buttons">
          <button type="button" className="button" onClick={onReset}>
            <FontAwesomeIcon icon={ICONS.UNDO} />
            {t('practice.reset')}
          </button>
          {question.explanation && (
            <button type="button" className="button" aria-expanded={isOpen} onClick={toggle}>
              {t('practice.explanation')}
              <FontAwesomeIcon icon={isOpen ? ICONS.UP : ICONS.OPEN} />
            </button>
          )}
        </div>
      </div>
      {!question.explanation && <p className="result-note">{t('practice.noExplanation')}</p>}
      {isOpen && (
        <div className="result-explanation">
          <Explanation question={question} />
        </div>
      )}
    </section>
  );
}

import { useTranslation } from 'react-i18next';
import { CorrectAnswer } from '../CorrectAnswer.jsx';
import { Explanation } from '../Explanation.jsx';

export function Result({ question, isCorrect, resultRef, textRef, onReset }) {
  const { t } = useTranslation();
  return (
    <section ref={resultRef} className={`result ${isCorrect ? 'is-correct' : 'is-incorrect'}`}>
      <div className="result-head">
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
        <button type="button" className="button" onClick={onReset}>
          {t('practice.reset')}
        </button>
      </div>
      <h3>{t('practice.explanation')}</h3>
      <Explanation question={question} />
    </section>
  );
}

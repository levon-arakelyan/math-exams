import { useTranslation } from 'react-i18next';
import { answersToTex } from '../../services/answer-checker.js';
import { isTyped } from '../../services/filters.js';
import { FormulaList } from '../Formula.jsx';
import { Markup } from '../Markup.jsx';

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
              {isTyped(question) ? (
                <FormulaList formulas={answersToTex(question.correctAnswer)} separator=", " />
              ) : (
                question.correctAnswer
              )}
            </span>
          )}
        </p>
        <button type="button" className="button" onClick={onReset}>
          {t('practice.reset')}
        </button>
      </div>
      <h3>{t('practice.explanation')}</h3>
      {question.explanation ? (
        <Markup source={question.explanation} figures={question.figures} />
      ) : (
        <p>{t('practice.noExplanation')}</p>
      )}
    </section>
  );
}

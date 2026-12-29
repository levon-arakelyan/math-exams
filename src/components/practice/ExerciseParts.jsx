import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { CloseButton } from './AnswerWindow.jsx';
import { Condition } from './Condition.jsx';

/**
 * An exercise that scrolls: `head`, its condition, `questions` (elements) and `footer`. If
 * `answerWindow` (from useAnswerWindow) is open, the questions are in it, or on narrow screens only
 * the one at `index` is below the condition, and `onStep` gets the index of the next one.
 */
export function ExerciseParts({
  page,
  scrollRef,
  answerWindow,
  head,
  questions,
  footer,
  index,
  onStep,
}) {
  const { isBeside, isStepped, close, host } = answerWindow;
  const condition = page.exercise.condition && <Condition exercise={page.exercise} />;

  if (isStepped) {
    return (
      <div ref={scrollRef} className="exercise-scroll is-stepped">
        <article key={page.id} className="exercise-sheet">
          <div className="exercise-text">{condition}</div>
          <StepBar index={index} count={questions.length} onStep={onStep} onClose={close} />
          <div key={index} className="exercise-step">
            {questions[index]}
            {index === questions.length - 1 && footer}
          </div>
        </article>
      </div>
    );
  }
  const answers = (
    <>
      {questions}
      {footer}
    </>
  );
  return (
    <div ref={scrollRef} className="exercise-scroll">
      <article key={page.id} className="exercise-sheet">
        {head}
        {condition}
        {!isBeside && answers}
      </article>
      {isBeside &&
        host &&
        createPortal(
          <article key={page.id} className="exercise-sheet">
            {answers}
          </article>,
          host,
        )}
    </div>
  );
}

function StepBar({ index, count, onStep, onClose }) {
  const { t } = useTranslation();
  const arrow = (icon, label, target) => (
    <button
      type="button"
      className="answer-window-button"
      aria-label={label}
      title={label}
      disabled={target < 0 || target >= count}
      onClick={() => onStep(target)}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );
  return (
    <nav className="step-bar" aria-label={t('answerWindow.title')}>
      {count > 1 ? (
        <>
          {arrow(ICONS.PREVIOUS, t('answerWindow.previous'), index - 1)}
          <span>{t('answerWindow.position', { number: index + 1, total: count })}</span>
          {arrow(ICONS.NEXT, t('answerWindow.next'), index + 1)}
        </>
      ) : (
        <span className="step-title">{t('answerWindow.title')}</span>
      )}
      <CloseButton onClose={onClose} />
    </nav>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { STATUS } from '../../config/constants.js';
import { EXAM_ANSWER } from '../../config/exam-tests.js';
import { ICONS } from '../../config/icons.js';
import { Markup } from '../Markup.jsx';

const NOTHING = [];

/**
 * The options, each with a button that crosses it out, or a text field. Without `onChange` the answer is
 * only shown, and with `status` it is marked as right or wrong.
 */
export function ExamAnswer({ question, answer, crossed = NOTHING, status, onChange, onCross }) {
  const { t } = useTranslation();
  if (question.options.length === 0) {
    return (
      <label className="field">
        <span className="field-label">{t('examTests.yourAnswer')}</span>
        <input
          className={`input paper-input ${status ? `is-${status}` : ''}`}
          type="text"
          autoComplete="off"
          maxLength={EXAM_ANSWER.MAX_TYPED_LENGTH}
          value={answer ?? ''}
          disabled={!onChange}
          onChange={(event) => onChange(event.target.value.replace(EXAM_ANSWER.NOT_ALLOWED, ''))}
        />
        {onChange && <span className="hint">{t('examTests.typedHint')}</span>}
      </label>
    );
  }
  return (
    <div className="paper-options">
      {question.options.map(({ letter, content }) => {
        const isChosen = letter === answer;
        const isCorrect = Boolean(status) && letter === question.correctAnswer;
        const isCrossed = crossed.includes(letter);
        const crossLabel = t(isCrossed ? 'examTests.uncross' : 'examTests.cross', { letter });
        const look = [
          isChosen && !status && 'is-chosen',
          isCorrect && `is-${STATUS.CORRECT}`,
          isChosen && status === STATUS.INCORRECT && `is-${STATUS.INCORRECT}`,
          isCrossed && 'is-crossed',
        ];
        return (
          <div key={letter} className="exam-option">
            <button
              type="button"
              className={['paper-option', ...look].filter(Boolean).join(' ')}
              aria-pressed={isChosen}
              disabled={!onChange}
              // Pressing the chosen one again removes the answer.
              onClick={() => onChange(isChosen ? '' : letter)}
            >
              <span className="paper-option-mark">
                {isChosen && <FontAwesomeIcon icon={ICONS.STATUS[STATUS.CORRECT]} />}
              </span>
              <span className="paper-option-number">{letter}</span>
              <Markup source={content} figures={question.figures} />
            </button>
            {onCross && (
              <button
                type="button"
                className="cross-button"
                aria-pressed={isCrossed}
                aria-label={crossLabel}
                title={crossLabel}
                onClick={() => onCross(letter)}
              >
                <FontAwesomeIcon icon={ICONS.CROSS_OUT} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

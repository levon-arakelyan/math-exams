import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { STATUS } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { getStatus } from '../../services/atestavorum.js';
import { Markup } from '../Markup.jsx';

/**
 * The options or a text field. The answer can be changed any time; without `onChange` it is only
 * shown, and with `correct` it is marked as right or wrong.
 */
export function AnswerField({ question, answer, correct, onChange }) {
  const { t } = useTranslation();
  if (question.options.length > 0) {
    return (
      <div className="paper-options">
        {question.options.map((option) => (
          <Option
            key={option.letter}
            {...option}
            figures={question.figures}
            isChosen={option.letter === answer}
            correct={correct}
            onChange={onChange}
          />
        ))}
      </div>
    );
  }
  const status = correct ? `is-${getStatus(answer, correct)}` : '';
  return (
    <label className="field">
      <span className="field-label">{t('atestavorum.yourAnswer')}</span>
      <input
        className={`input paper-input ${status}`}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={ATESTAVORUM.MAX_TYPED_LENGTH}
        aria-label={t('atestavorum.typedLabel', { number: question.number })}
        value={answer ?? ''}
        disabled={!onChange}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function getOptionStatus(isChosen, isCorrect, correct) {
  if (!correct) return isChosen ? 'is-chosen' : '';
  if (isCorrect) return `is-${STATUS.CORRECT}`;
  return isChosen ? `is-${STATUS.INCORRECT}` : '';
}

function Option({ letter, content, figures, isChosen, correct, onChange }) {
  const { t } = useTranslation();
  const isCorrect = letter === correct;
  return (
    <button
      type="button"
      className={`paper-option ${getOptionStatus(isChosen, isCorrect, correct)}`}
      aria-pressed={isChosen}
      disabled={!onChange}
      // Pressing the chosen one again removes the answer.
      onClick={() => onChange(isChosen ? '' : letter)}
    >
      <span className="paper-option-mark">
        {isChosen && <FontAwesomeIcon icon={ICONS.STATUS[STATUS.CORRECT]} />}
      </span>
      <span className="paper-option-number">{letter})</span>
      <Markup source={content} figures={figures} />
      {correct && (isChosen || isCorrect) && (
        <p className="paper-option-note">
          {isChosen && <span>{t('atestavorum.yourAnswer')}</span>}
          {isCorrect && (
            <span>
              <FontAwesomeIcon icon={ICONS.STATUS[STATUS.CORRECT]} />{' '}
              {t('atestavorum.correctOption')}
            </span>
          )}
        </p>
      )}
    </button>
  );
}

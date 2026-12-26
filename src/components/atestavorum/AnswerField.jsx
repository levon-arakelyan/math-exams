import { useTranslation } from 'react-i18next';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { Choices } from '../Choices.jsx';

/**
 * The options or a text field. The answer can be changed any time; without `onChange` it is only
 * shown, and with `correct` the right option is marked.
 */
export function AnswerField({ question, answer, correct, onChange }) {
  const { t } = useTranslation();
  if (question.options.length > 0) {
    return <Choices question={question} answer={answer} correct={correct} onChange={onChange} />;
  }
  if (!onChange) return null;
  return (
    <input
      className="input test-input"
      type="text"
      inputMode="decimal"
      autoComplete="off"
      maxLength={ATESTAVORUM.MAX_TYPED_LENGTH}
      aria-label={t('atestavorum.typedLabel', { number: question.number })}
      value={answer ?? ''}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PAPER_TYPES } from '../../config/atestavorum-created.js';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { Field } from '../Field.jsx';

const TOTAL = ATESTAVORUM.QUESTIONS;

/**
 * How many questions of a whole test have options and how many don't: { [type]: count }. Together they
 * are always as many as in a real test, so a change of one also changes the other.
 */
export function SplitFields({ split, onChange }) {
  const { t } = useTranslation();
  /** What is being written, because the field can be empty for a moment */
  const [written, setWritten] = useState(null);
  const change = (type, text) => {
    const digits = text.replace(NOT_DIGITS, '');
    const count = Math.min(TOTAL, Number(digits));
    setWritten({ type, text: digits && String(count) });
    onChange(
      Object.fromEntries(PAPER_TYPES.map((one) => [one, one === type ? count : TOTAL - count])),
    );
  };
  return (
    <div className="split-fields" role="group" aria-label={t('atestavorum.created.split')}>
      {PAPER_TYPES.map((type) => (
        <Field key={type} label={t(`atestavorum.created.types.${type}`)}>
          <input
            className="input"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={String(TOTAL).length}
            value={written?.type === type ? written.text : split[type]}
            onChange={(event) => change(type, event.target.value)}
            onFocus={(event) => event.target.select()}
            onBlur={() => setWritten(null)}
          />
        </Field>
      ))}
      <p className="hint">{t('atestavorum.created.splitHint', { count: TOTAL })}</p>
    </div>
  );
}

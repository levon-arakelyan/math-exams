import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { openBank } from '../storage/bank.js';
import { Field } from './Field.jsx';

export function PasswordForm({ onUnlock }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [isChecking, setIsChecking] = useState(false);
  /** The key of a text, or null. */
  const [error, setError] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setIsChecking(true);
    try {
      if (await openBank(inputRef.current.value.trim())) {
        onUnlock();
        return;
      }
      setError('gate.wrong');
    } catch (reason) {
      console.error(reason);
      setError('gate.loadError');
    }
    setIsChecking(false);
    inputRef.current.select();
  };

  return (
    <form className="gate" onSubmit={submit}>
      <h2>{t('gate.title')}</h2>
      <p className="hint">{t('gate.hint')}</p>
      <Field label={t('gate.label')}>
        <input
          ref={inputRef}
          type="password"
          className={error ? 'input is-invalid' : 'input'}
          autoComplete="current-password"
          autoFocus
          required
          onChange={() => setError(null)}
        />
      </Field>
      <p className="gate-error" role="alert">
        {error && t(error)}
      </p>
      <button type="submit" className="button is-primary" disabled={isChecking}>
        {t(isChecking ? 'gate.checking' : 'gate.submit')}
      </button>
    </form>
  );
}

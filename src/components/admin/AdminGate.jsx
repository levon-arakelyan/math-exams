import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GITHUB_ERROR } from '../../config/admin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { getSavedKey, openWork } from '../../storage/admin-store.js';
import { Field } from '../Field.jsx';
import { Notice } from '../Notice.jsx';

/** Asks for the GitHub key and reads the files. */
export function AdminGate() {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const inputRef = useRef(null);
  const [isOpening, setIsOpening] = useState(() => getSavedKey() !== null);
  const [error, setError] = useState(null);

  const open = async (accessKey) => {
    setIsOpening(true);
    setError(null);
    try {
      await openWork(accessKey);
    } catch (reason) {
      console.error(reason);
      setError(reason.kind ?? GITHUB_ERROR.OTHER);
      setIsOpening(false);
    }
  };

  useEffect(() => {
    const saved = getSavedKey();
    if (saved) open(saved);
    // Only once, when the page is opened.
  }, []);

  if (isOpening) {
    return (
      <div className="gate">
        <Notice>{t('loading')}</Notice>
      </div>
    );
  }
  const submit = (event) => {
    event.preventDefault();
    open(inputRef.current.value.trim());
  };
  return (
    <form className="gate" onSubmit={submit}>
      <h2>{t('title')}</h2>
      <p className="hint">{t('gate.hint')}</p>
      <Field label={t('gate.label')}>
        <input ref={inputRef} type="password" className="input" autoComplete="off" autoFocus required />
      </Field>
      <p className="gate-error" role="alert">
        {error && t(`errors.${error}`)}
      </p>
      <button type="submit" className="button is-primary">
        {t('gate.submit')}
      </button>
    </form>
  );
}

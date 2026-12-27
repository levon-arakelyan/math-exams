import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EXACT_FIELDS } from '../../config/blackboard.js';

/** The hint of a tool and fields for exact values. `onDraw` returns if they could be read. */
export function ExactForm({ tool, onDraw }) {
  const { t } = useTranslation();
  const [isWrong, setIsWrong] = useState(false);

  const submit = (event) => {
    event.preventDefault();
    setIsWrong(!onDraw(Object.fromEntries(new FormData(event.currentTarget))));
  };

  return (
    <form className="blackboard-hint" onSubmit={submit} onChange={() => setIsWrong(false)}>
      <span>{t(`blackboard.exactHints.${tool}`)}</span>
      {EXACT_FIELDS[tool].map(({ name, isFunction, isRequired, initial }) => (
        <label key={name}>
          {t(`blackboard.fields.${tool}.${name}`)}
          <input
            type="text"
            name={name}
            className={isFunction ? 'blackboard-input' : 'blackboard-input is-number'}
            autoComplete="off"
            required={isRequired}
            defaultValue={initial}
          />
        </label>
      ))}
      <button type="submit" className="button">
        {t('blackboard.draw')}
      </button>
      {isWrong && <span role="alert">{t('blackboard.wrongValues')}</span>}
    </form>
  );
}

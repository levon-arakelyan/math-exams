import { useTranslation } from 'react-i18next';

export function TypedAnswer({ attempt, inputRef, onAnswer }) {
  const { t } = useTranslation();
  const submit = (event) => {
    event.preventDefault();
    const answer = inputRef.current.value.trim();
    if (answer) onAnswer(answer);
  };
  return (
    <form className="typed" onSubmit={submit}>
      <input
        ref={inputRef}
        className="input"
        type="text"
        autoComplete="off"
        aria-label={t('practice.typedLabel')}
        defaultValue={attempt?.answer}
        disabled={Boolean(attempt)}
        required
      />
      {!attempt && (
        <button type="submit" className="button is-primary">
          {t('practice.check')}
        </button>
      )}
    </form>
  );
}

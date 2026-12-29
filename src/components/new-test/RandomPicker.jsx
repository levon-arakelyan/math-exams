import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { SELECTION } from '../../config/created-tests.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { countQuestions } from '../../services/created-tests.js';
import { AddButton } from './AddButton.jsx';

/** Adds random exercises from the chosen place. `onAdd(count)` returns those that it added. */
export function RandomPicker({ isDisabled, onAdd }) {
  const { t } = useTranslation();
  const [count, setCount] = useState('');
  const [added, setAdded] = useState(null);
  const submit = (event) => {
    event.preventDefault();
    setAdded(onAdd(Number(count)));
  };
  const input = (
    <input
      className="input"
      type="text"
      inputMode="numeric"
      autoComplete="off"
      maxLength={String(SELECTION.MAX_RANDOM).length}
      placeholder={t('newTest.randomPlaceholder')}
      value={count}
      onChange={(event) => setCount(event.target.value.replace(NOT_DIGITS, ''))}
    />
  );
  return (
    <form className="new-test-random" onSubmit={submit}>
      <label>
        <Trans t={t} i18nKey="newTest.random" components={{ count: input }} />
      </label>
      <AddButton type="submit" disabled={isDisabled || Number(count) === 0} />
      <p role="status">
        {added &&
          (added.length > 0
            ? t('newTest.added', { questions: countQuestions(added), exercises: added.length })
            : t('newTest.nothingAdded'))}
      </p>
    </form>
  );
}

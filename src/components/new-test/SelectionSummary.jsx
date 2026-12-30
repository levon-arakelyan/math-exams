import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { KIND_ORDER, SELECTION_MODE } from '../../config/created-tests.js';
import { ICONS } from '../../config/icons.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { countPoints, countQuestions, KIND_COUNTS } from '../../services/created-tests.js';
import { formatPlace, getIdParts } from '../../services/exercises.js';
import { Field } from '../Field.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';
import { LimitWarning } from './LimitWarning.jsx';

/**
 * What the new test has so far, its time, and the button that makes it. `selection` is from
 * useTestSelection, and `onOpen` opens the place of an exercise.
 */
export function SelectionSummary({ selection, onOpen, onCreate }) {
  const { t } = useTranslation();
  const { mode, chosen, counts, suggested, isSuggested } = selection;
  const isFull = mode === SELECTION_MODE.FULL;
  return (
    <aside className="new-test-summary">
      <ViewSwitch
        label={t('newTest.mode')}
        views={Object.values(SELECTION_MODE).map((id) => ({ id, name: t(`newTest.modes.${id}`) }))}
        value={mode}
        onChange={selection.setMode}
      />
      <p className="hint">{t(`newTest.modeHints.${mode}`)}</p>
      <dl>
        <div>
          <dt>{t('newTest.questions')}</dt>
          <dd>{countQuestions(chosen)}</dd>
        </div>
        <div>
          <dt>{t('newTest.points')}</dt>
          <dd>{countPoints(chosen)}</dd>
        </div>
      </dl>
      <LimitWarning isAtLimit={selection.isAtLimit} />
      <ul className="new-test-kinds">
        {KIND_ORDER.map((kind) => (
          <Kind
            key={kind}
            kind={kind}
            exercises={chosen.filter((page) => page.kind === kind)}
            count={counts.get(kind)}
            needed={isFull ? KIND_COUNTS.get(kind) : null}
            onOpen={onOpen}
            onRemove={selection.remove}
          />
        ))}
      </ul>
      {isFull && (
        <button
          type="button"
          className="button"
          disabled={!selection.hasRoom}
          onClick={selection.fill}
        >
          {t('newTest.fill')}
        </button>
      )}
      <Field label={t('newTest.minutes')}>
        <input
          className="input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={selection.writtenMinutes}
          disabled={chosen.length === 0}
          onChange={(event) => selection.setMinutes(event.target.value.replace(NOT_DIGITS, ''))}
        />
      </Field>
      {chosen.length > 0 && !isSuggested && (
        <button type="button" className="link-button" onClick={() => selection.setMinutes(null)}>
          {t('newTest.suggested', { minutes: suggested })}
        </button>
      )}
      <button
        type="button"
        className="button is-primary"
        disabled={!selection.create}
        onClick={onCreate}
      >
        {t('newTest.create')}
      </button>
      <button
        type="button"
        className="button"
        disabled={chosen.length === 0}
        onClick={selection.clear}
      >
        {t('filters.clear')}
      </button>
    </aside>
  );
}

/** How many exercises of a kind are chosen, of those that are `needed`, and which they are */
function Kind({ kind, exercises, count, needed, onOpen, onRemove }) {
  const { t } = useTranslation();
  const isTooMany = needed !== null && count > needed;
  return (
    <li>
      <p>
        <span>{t(`newTest.kinds.${kind}`)}</span>
        <b className={isTooMany ? 'is-too-many' : undefined}>
          {needed === null ? count : t('newTest.ofNeeded', { count, needed })}
        </b>
      </p>
      {exercises.length > 0 && (
        <ul>
          {exercises.map(({ id }) => {
            const place = getIdParts(id);
            const name = [
              t(`books.${place.book}`),
              t('shtemaran.path.chapter', { number: place.chapter }),
              t('shtemaran.path.section', { number: place.section }),
              t('shtemaran.path.exercise', { number: place.number }),
            ].join(', ');
            return (
              <li key={id}>
                <button type="button" title={name} aria-label={name} onClick={() => onOpen(place)}>
                  {formatPlace(t, place)}
                </button>
                <button
                  type="button"
                  title={t('newTest.removeNamed', { name })}
                  aria-label={t('newTest.removeNamed', { name })}
                  onClick={() => onRemove(id)}
                >
                  <FontAwesomeIcon icon={ICONS.REMOVE} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
}

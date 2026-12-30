import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { PAPER_TYPES } from '../../config/atestavorum-created.js';
import { ATESTAVORUM } from '../../config/atestavorum.js';
import { SELECTION_MODE } from '../../config/created-tests.js';
import { ICONS } from '../../config/icons.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { Field } from '../Field.jsx';
import { LimitWarning } from '../new-test/LimitWarning.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';
import { SplitFields } from './SplitFields.jsx';

/**
 * What the new test for teachers has so far, its time, and the button that makes it. `selection` is from
 * usePaperSelection, `limitText` says how many questions fit, `getPlace` returns { code, name } of a
 * question, and `onOpen` opens it.
 */
export function PaperSummary({ selection, limitText, getPlace, onOpen, onCreate }) {
  const { t } = useTranslation();
  const { mode, split, chosen, counts, suggested, isSuggested } = selection;
  const isFull = mode === SELECTION_MODE.FULL;
  return (
    <aside className="new-test-summary">
      <ViewSwitch
        label={t('newTest.mode')}
        views={Object.values(SELECTION_MODE).map((id) => ({ id, name: t(`newTest.modes.${id}`) }))}
        value={mode}
        onChange={selection.setMode}
      />
      <p className="hint">
        {t(`atestavorum.newTest.modeHints.${mode}`, { count: ATESTAVORUM.QUESTIONS })}
      </p>
      {isFull && <SplitFields split={split} onChange={selection.setSplit} />}
      <dl>
        <div>
          <dt>{t('newTest.questions')}</dt>
          <dd>{chosen.length}</dd>
        </div>
      </dl>
      <LimitWarning isAtLimit={selection.isAtLimit} text={limitText} />
      <ul className="new-test-kinds">
        {PAPER_TYPES.map((type) => (
          <Type
            key={type}
            type={type}
            items={chosen.filter((item) => item.type === type)}
            count={counts[type]}
            needed={isFull ? split[type] : null}
            getPlace={getPlace}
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
        {t('atestavorum.newTest.create')}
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

/** How many questions of a type are chosen, of those that are `needed`, and which they are */
function Type({ type, items, count, needed, getPlace, onOpen, onRemove }) {
  const { t } = useTranslation();
  const isTooMany = needed !== null && count > needed;
  return (
    <li>
      <p>
        <span>{t(`atestavorum.created.types.${type}`)}</span>
        <b className={isTooMany ? 'is-too-many' : undefined}>
          {needed === null ? count : t('newTest.ofNeeded', { count, needed })}
        </b>
      </p>
      {items.length > 0 && (
        <ul>
          {items.map((item) => {
            const { code, name } = getPlace(item);
            const removeLabel = t('newTest.removeNamed', { name });
            return (
              <li key={item.id}>
                <button type="button" title={name} aria-label={name} onClick={() => onOpen(item)}>
                  {code}
                </button>
                <button
                  type="button"
                  title={removeLabel}
                  aria-label={removeLabel}
                  onClick={() => onRemove(item.id)}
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

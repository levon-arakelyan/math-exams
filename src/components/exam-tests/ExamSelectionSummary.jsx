import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { EXERCISE } from '../../config/constants.js';
import { SELECTION_MODE } from '../../config/created-tests.js';
import { EXAM_TESTS } from '../../config/exam-tests.js';
import { ICONS } from '../../config/icons.js';
import { NOT_DIGITS } from '../../config/tests.js';
import { Field } from '../Field.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';

/**
 * What the new test has so far, its time, and the button that makes it. `selection` is from
 * useExamSelection, and `onOpen` opens the place of a question.
 */
export function ExamSelectionSummary({ exam, selection, onOpen, onCreate }) {
  const { t } = useTranslation();
  const { mode, isWhole, chosen, needed, suggested, isSuggested } = selection;
  const hasModules = EXAM_TESTS[exam.id].modules.length > 1;
  const wholeHint = hasModules ? 'fullWithModules' : mode;
  return (
    <aside className="new-test-summary">
      <ViewSwitch
        label={t('newTest.mode')}
        views={Object.values(SELECTION_MODE).map((id) => ({ id, name: t(`newTest.modes.${id}`) }))}
        value={mode}
        onChange={selection.setMode}
      />
      <p className="hint">
        {t(`examTests.newTest.modeHints.${isWhole ? wholeHint : mode}`, { count: needed })}
      </p>
      <dl>
        <div>
          <dt>{t('examTests.questions')}</dt>
          <dd className={selection.isTooMany ? 'is-too-many' : undefined}>
            {isWhole ? t('newTest.ofNeeded', { count: chosen.length, needed }) : chosen.length}
          </dd>
        </div>
      </dl>
      <ul className="new-test-kinds">
        {exam.domains.map(({ id, name, skills }) => (
          <Domain
            key={id}
            name={name}
            skills={skills}
            items={chosen.filter(({ domain }) => domain === id)}
            onOpen={onOpen}
            onRemove={selection.remove}
          />
        ))}
      </ul>
      {isWhole && (
        <button
          type="button"
          className="button"
          disabled={!selection.canAdd}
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
          // A whole test always has the time of the real one.
          disabled={isWhole || chosen.length === 0}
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

/** The chosen questions of a domain. In 2.15, 2 is the place of the skill in the domain. */
function Domain({ name, skills, items, onOpen, onRemove }) {
  const { t } = useTranslation();
  return (
    <li>
      <p>
        <span>{name}</span>
        <b>{items.length}</b>
      </p>
      {items.length > 0 && (
        <ul>
          {items.map((item) => {
            const skillIndex = skills.findIndex(({ id }) => id === item.skill);
            const place = t('examTests.newTest.place', {
              name: skills[skillIndex].name,
              number: item.number,
            });
            const removeLabel = t('newTest.removeNamed', { name: place });
            return (
              <li key={item.id}>
                <button type="button" title={place} aria-label={place} onClick={() => onOpen(item)}>
                  {[skillIndex + 1, item.number].join(EXERCISE.PLACE_SEPARATOR)}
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

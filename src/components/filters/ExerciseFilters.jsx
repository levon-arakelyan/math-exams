import { useTranslation } from 'react-i18next';
import { EXERCISE, STATUS } from '../../config/constants.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

const STATUSES = Object.values(STATUS);

/** The filters of exams with exercises. `change` gets the filters that are different now. */
export function ExerciseFilters({ exam, filters, change }) {
  const { t } = useTranslation();
  const { id, skills, statuses } = filters;
  const changeId = (part, value) => change({ id: { ...id, [part]: value } });
  const named = (ids, getKey) => ids.map((item) => ({ id: item, name: t(getKey(item)) }));

  const dropdown = (label, items, value, onChange) => (
    <Field label={label}>
      <Select isWrapping value={value} allLabel={t('filters.all')} items={items} onChange={onChange} />
    </Field>
  );
  /** For filters that hold a list of chosen values: a dropdown chooses one or none. */
  const listDropdown = (label, items, [chosen = ''], onChange) =>
    dropdown(label, items, chosen, (value) => onChange(value ? [value] : []));

  return (
    <>
      {dropdown(
        t('idParts.book'),
        named(EXERCISE.BOOKS, (book) => `books.${book}`),
        id.book,
        (value) => changeId('book', value),
      )}
      {dropdown(
        t('idParts.chapter'),
        named(EXERCISE.CHAPTERS, (chapter) => `chapters.${chapter}`),
        id.chapter,
        (value) => changeId('chapter', value),
      )}
      {listDropdown(
        t('idParts.section'),
        exam.domains.flatMap((domain) => domain.skills),
        skills,
        (chosen) => change({ skills: chosen }),
      )}
      <Field label={t('idParts.number')}>
        <input
          placeholder='Գրեք խնդրի համարը'
          type="number"
          min="1"
          className="input"
          value={id.number}
          onChange={(event) => changeId('number', event.target.value)}
        />
      </Field>
      {listDropdown(
        t('filters.status'),
        named(STATUSES, (status) => `status.${status}`),
        statuses,
        (chosen) => change({ statuses: chosen }),
      )}
    </>
  );
}

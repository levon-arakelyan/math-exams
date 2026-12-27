import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { EXERCISE, STATUS } from '../../config/constants.js';
import { getBookSections } from '../../services/exercises.js';
import { changeIdPart, isIdPartOpen } from '../../services/filters.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

const STATUSES = Object.values(STATUS);

/** The filters of exams with exercises. `change` gets the filters that are different now. */
export function ExerciseFilters({ exam, questions, filters, change }) {
  const { t } = useTranslation();
  const [status = ''] = filters.statuses;
  return (
    <>
      <Field label={t('filters.status')}>
        <Select
          isWrapping
          value={status}
          allLabel={t('filters.all')}
          items={STATUSES.map((id) => ({ id, name: t(`status.${id}`) }))}
          onChange={(value) => change({ statuses: value ? [value] : [] })}
        />
      </Field>
      <BookFilters
        exam={exam}
        questions={questions}
        id={filters.id}
        onChange={(id) => change({ id })}
      />
    </>
  );
}

/** Finds an exercise by its place in the book. Each field opens after the one above it is chosen. */
function BookFilters({ exam, questions, id, onChange }) {
  const { t } = useTranslation();
  const { book, chapter } = id;
  const sections = useMemo(
    () => getBookSections(exam, questions, { book, chapter }),
    [exam, questions, book, chapter],
  );
  const changePart = (part, value) => onChange(changeIdPart(id, part, value));
  const dropdown = (part, items) => (
    <Field label={t(`idParts.${part}`)}>
      <Select
        isWrapping
        isDisabled={!isIdPartOpen(id, part)}
        value={id[part]}
        allLabel={t('filters.all')}
        items={items}
        onChange={(value) => changePart(part, value)}
      />
    </Field>
  );

  return (
    <fieldset className="book-filters">
      <legend>{t('filters.inBook')}</legend>
      {dropdown('book', EXERCISE.BOOKS.map((item) => ({ id: item, name: t(`books.${item}`) })))}
      {dropdown(
        'chapter',
        EXERCISE.CHAPTERS.map((item) => ({ id: item, name: t(`chapters.${item}`) })),
      )}
      {dropdown(
        'section',
        sections.map(({ number, name }) => ({
          id: number,
          name: t('filters.bookSection', { number, name }),
        })),
      )}
      <Field label={t('idParts.number')}>
        <input
          placeholder={t('filters.numberPlaceholder')}
          type="number"
          min="1"
          className="input"
          disabled={!isIdPartOpen(id, 'number')}
          value={id.number}
          onChange={(event) => changePart('number', event.target.value)}
        />
      </Field>
    </fieldset>
  );
}

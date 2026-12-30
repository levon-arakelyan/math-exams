import { useTranslation } from 'react-i18next';
import { useBookItems } from '../../hooks/useBookItems.js';
import { getIdParts } from '../../services/exercises.js';
import { Field } from '../Field.jsx';
import { Select } from '../Select.jsx';

/**
 * Where in the books the exercises are chosen. `books` are from getBooks, and the empty parts of `place`
 * mean all books, chapters, sections or exercises.
 */
export function PlacePicker({ books, place, onChange }) {
  const { t } = useTranslation();
  const bookItems = useBookItems(books.map(({ book }) => book));
  const choose = t('newTest.choose');
  const chapters = books.find(({ book }) => book === place.book)?.chapters ?? [];
  const sections = chapters.find(({ chapter }) => chapter === place.chapter)?.sections ?? [];
  const pages = sections.find((section) => section.place.section === place.section)?.pages ?? [];
  return (
    <div className="new-test-place">
      <Field label={t('newTest.book')}>
        <Select
          value={place.book}
          allLabel={choose}
          items={bookItems}
          onChange={(book) => onChange({ book, chapter: '', section: '', number: '' })}
        />
      </Field>
      <Field label={t('newTest.chapter')}>
        <Select
          value={place.chapter}
          allLabel={choose}
          items={chapters.map(({ chapter }) => ({
            id: chapter,
            name: t('shtemaran.sectionName', { number: chapter, name: t(`chapters.${chapter}`) }),
          }))}
          isDisabled={!place.book}
          onChange={(chapter) => onChange({ ...place, chapter, section: '', number: '' })}
        />
      </Field>
      <Field label={t('newTest.section')} className="is-section">
        <Select
          value={place.section}
          allLabel={choose}
          items={sections.map(({ place: { section }, name }) => ({
            id: section,
            name: t('shtemaran.sectionName', { number: section, name }),
          }))}
          isDisabled={!place.chapter}
          onChange={(section) => onChange({ ...place, section, number: '' })}
        />
      </Field>
      <Field label={t('newTest.exercise')}>
        <Select
          value={place.number}
          allLabel={t('filters.all')}
          items={pages.map(({ id, exercise }) => ({
            id: getIdParts(id).number,
            name: t('shtemaran.path.exercise', { number: exercise.number }),
          }))}
          isDisabled={!place.section}
          onChange={(number) => onChange({ ...place, number })}
        />
      </Field>
    </div>
  );
}

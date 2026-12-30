import { useTranslation } from 'react-i18next';
import { EXERCISE } from '../config/constants.js';

/** The books with their years, for a Select */
export function useBookItems(books) {
  const { t } = useTranslation();
  return books.map((book) => ({
    id: book,
    name: t('shtemaran.bookWithYear', {
      book: t(`books.${book}`),
      year: EXERCISE.BOOK_YEARS[book],
    }),
  }));
}

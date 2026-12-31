import { useTranslation } from 'react-i18next';
import { LibraryBook } from '../components/library/LibraryBook.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { EXERCISE, LANGUAGE } from '../config/constants.js';
import { ICONS } from '../config/icons.js';
import { LIBRARY_GROUPS } from '../config/library.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { canDownload } from '../storage/access.js';
import { DefaultPage } from './DefaultPage.jsx';

/** The books that the questions of the site are from, to download. Only for teachers. It belongs to no exam. */
export function LibraryPage() {
  if (!canDownload()) return <DefaultPage />;
  return (
    <LanguageScope language={LANGUAGE.ARMENIAN}>
      <Library />
    </LanguageScope>
  );
}

const getBookName = (t, { book, schoolBook }) =>
  schoolBook
    ? t(`atestavorum.books.${schoolBook}`)
    : t('shtemaran.bookWithYear', { book: t(`books.${book}`), year: EXERCISE.BOOK_YEARS[book] });

function Library() {
  const { t } = useTranslation();
  return (
    <TestsFrame title={t('library.title')}>
      <TestHead title={t('library.title')} icon={ICONS.LIBRARY} />
      <div className="test-bank">
        <div className="test-years">
          {LIBRARY_GROUPS.map(({ id, folder, books }) => (
            <section key={id} className="test-year is-wide">
              <h3>{t(`library.groups.${id}`)}</h3>
              <ul className="library-books">
                {books.map((item) => (
                  <LibraryBook
                    key={item.file}
                    path={`${folder}/${item.file}`}
                    name={getBookName(t, item)}
                    megabytes={item.megabytes}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </TestsFrame>
  );
}

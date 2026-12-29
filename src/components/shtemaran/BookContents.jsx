import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EXERCISE } from '../../config/constants.js';
import { useKeepVisible } from '../../hooks/useKeepVisible.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { isPageAnswered, isSameSection } from '../../services/exercises.js';

/**
 * The chapters of the chosen book, or of all books, with their sections. `place` is what is chosen,
 * and `onChoose` gets the new choice, or nothing for all books.
 */
export function BookContents({ books, place, onChoose }) {
  const { t } = useTranslation();
  const listRef = useRef(null);
  const chosenRef = useRef(null);

  useKeepVisible(
    listRef,
    chosenRef,
    [books.length, place.book, place.chapter, place.section].join(),
  );

  const shownBooks = books.filter(({ book }) => !place.book || book === place.book);
  return (
    <div className="book-contents">
      <div className="book-switch" role="group" aria-label={t('shtemaran.book')}>
        {EXERCISE.BOOKS.map((book) => (
          <button
            key={book}
            type="button"
            aria-pressed={place.book === book}
            onClick={() => onChoose({ book })}
          >
            {t(`books.${book}`)}
          </button>
        ))}
        <button type="button" aria-pressed={!place.book} onClick={() => onChoose()}>
          {t('filters.all')}
        </button>
      </div>
      <div ref={listRef} className="book-list">
        {shownBooks.map(({ book, chapters }) => (
          <div key={book}>
            {!place.book && <h2>{t(`books.${book}`)}</h2>}
            {chapters.map(({ chapter, sections }) => (
              <section key={chapter}>
                <button
                  type="button"
                  className="book-chapter"
                  title={t(`chapters.${chapter}`)}
                  aria-pressed={isSameSection(place, { book, chapter, section: '' })}
                  onClick={() => onChoose({ book, chapter })}
                >
                  <span>
                    {t('shtemaran.chapterName', {
                      number: chapter,
                      name: t(`chapters.${chapter}`),
                    })}
                  </span>
                </button>
                {sections.map((section) => {
                  const isChosen = isSameSection(place, section.place);
                  return (
                    <SectionButton
                      key={section.place.section}
                      ref={isChosen ? chosenRef : undefined}
                      section={section}
                      isChosen={isChosen}
                      onClick={() => onChoose(section.place)}
                    />
                  );
                })}
              </section>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionButton({ ref, section: { place, name, pages }, isChosen, onClick }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const solved = pages.filter((page) => isPageAnswered(page, progress)).length;
  return (
    <button
      ref={ref}
      type="button"
      className="book-section"
      title={name}
      aria-pressed={isChosen}
      onClick={onClick}
    >
      <b>{place.section}</b>
      <span>{name}</span>
      <small>{t('shtemaran.solved', { solved, total: pages.length })}</small>
    </button>
  );
}

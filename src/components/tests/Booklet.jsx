import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { findSection } from '../../services/test-blank.js';
import { PageText } from '../PageText.jsx';

/** The questions of the test, one task with all its questions at a time. */
export function Booklet({ pages, index, onOpenPage, renderAfter }) {
  const { t } = useTranslation();
  const page = pages[index];
  const { level, type } = findSection(page.questions[0].number);

  const arrow = (icon, title, target) => (
    <button
      type="button"
      className="jump"
      title={title}
      aria-label={title}
      disabled={!pages[target]}
      onClick={() => onOpenPage(target)}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  return (
    <section className="practice booklet" aria-label={t('tests.booklet')}>
      <article key={page.id} className="card is-exercise">
        <header className="card-head">
          <h2>{t(`tests.levels.${level}`)}</h2>
          <span className="card-id">{t(`tests.types.${type}`)}</span>
        </header>
        <PageText page={page} renderAfter={renderAfter} />
      </article>
      <nav className="navigator" aria-label={t('tests.booklet')}>
        {arrow(ICONS.PREVIOUS, t('tests.previous'), index - 1)}
        <span className="booklet-page">
          {t('tests.page', { number: index + 1, total: pages.length })}
        </span>
        {arrow(ICONS.NEXT, t('tests.next'), index + 1)}
      </nav>
    </section>
  );
}

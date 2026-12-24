import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { ScreenText } from '../ScreenText.jsx';

/** The row above the filters and the question. `panelId` is the ID of the filter panel. */
export function FilterBar({ panelId, isOpen, onToggle, matchCount, isPreparing, onDownload }) {
  const { t, i18n } = useTranslation();
  return (
    <div className="filter-bar" lang={i18n.language}>
      <button
        type="button"
        className="button filter-toggle"
        aria-controls={panelId}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <span className="filter-summary">
          {t('filters.title')}
          <span className="match-count">
            <ScreenText
              text={t('filters.found', { count: matchCount })}
              shortText={t('filters.foundShort', { count: matchCount })}
            />
          </span>
        </span>
        <FontAwesomeIcon icon={ICONS.OPEN} />
      </button>
      <button
        type="button"
        className="button is-primary download"
        disabled={isPreparing || matchCount === 0}
        onClick={onDownload}
      >
        <FontAwesomeIcon icon={ICONS.DOWNLOAD} />
        {isPreparing ? (
          t('filters.downloadBusy')
        ) : (
          <ScreenText text={t('filters.download')} shortText={t('filters.downloadShort')} />
        )}
      </button>
    </div>
  );
}

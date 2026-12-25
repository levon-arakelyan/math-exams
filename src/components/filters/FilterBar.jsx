import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { ScreenText } from '../ScreenText.jsx';
import { DownloadMenu } from './DownloadMenu.jsx';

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
      <DownloadMenu
        isPreparing={isPreparing}
        isDisabled={matchCount === 0}
        onDownload={onDownload}
      />
    </div>
  );
}

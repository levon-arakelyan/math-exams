import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { Calculator } from '../Calculator.jsx';
import { ScreenText } from '../ScreenText.jsx';
import { DownloadModal } from './DownloadModal.jsx';

/**
 * The row above the filters and the question. `panelId` is the ID of the filter panel, and `board`
 * is from useBlackboard. `download` is from useDownload.
 */
export function FilterBar({
  panelId,
  isOpen,
  onToggle,
  matchCount,
  board,
  download,
}) {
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
      <BlackboardButton board={board} />
      <Calculator />
      <DownloadModal
        questionCount={download.questionCount}
        description={download.description}
        isPreparing={download.isPreparing}
        onDownload={download.start}
      />
    </div>
  );
}

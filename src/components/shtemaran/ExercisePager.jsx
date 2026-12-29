import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** First, previous, the position among the found exercises, next, last. `children` are on its top edge. */
export function ExercisePager({ index, count, onSelect, children }) {
  const { t } = useTranslation();
  const last = count - 1;
  const arrow = (icon, title, target, isDisabled) => (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={isDisabled}
      onClick={() => onSelect(target)}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );
  return (
    <nav className="exercise-pager" aria-label={t('practice.navigator')}>
      {children}
      {arrow(ICONS.FIRST, t('practice.goFirst'), 0, index === 0)}
      {arrow(ICONS.PREVIOUS, t('practice.goPrevious'), index - 1, index === 0)}
      <span>{t('shtemaran.position', { number: index + 1, total: count })}</span>
      {arrow(ICONS.NEXT, t('practice.goNext'), index + 1, index === last)}
      {arrow(ICONS.LAST, t('practice.goLast'), last, index === last)}
    </nav>
  );
}

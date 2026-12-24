import { useTranslation } from 'react-i18next';
import { DifficultyMeter } from '../DifficultyMeter.jsx';

/** The difficulty and ID in the corner of a card. */
export function CardMeta({ id, difficultyId }) {
  const { t } = useTranslation();
  return (
    <div className="card-meta">
      <DifficultyMeter difficultyId={difficultyId} />
      <span className="card-id">{t('practice.idLabel', { id })}</span>
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import { DIFFICULTIES, getDifficulty } from '../config/taxonomy.js';

export function DifficultyMeter({ difficultyId }) {
  const { t } = useTranslation();
  const { level } = getDifficulty(difficultyId);
  return (
    <span className="meter">
      <span className="meter-bars" aria-hidden="true">
        {DIFFICULTIES.map((item) => (
          <span key={item.id} className={item.level <= level ? 'bar is-filled' : 'bar'} />
        ))}
      </span>
      {t(`difficulty.${difficultyId}`)}
    </span>
  );
}

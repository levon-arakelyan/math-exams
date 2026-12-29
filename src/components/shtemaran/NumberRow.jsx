import { useTranslation } from 'react-i18next';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getExerciseStatus } from '../../services/exercises.js';
import { NumberStrip } from '../NumberStrip.jsx';

/** The numbers of the exercises that the filters found in the open section. `page` is the open one. */
export function NumberRow({ page, pages, onOpen }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const items = pages.map((item) => {
    const { number } = item.exercise;
    const status = getExerciseStatus(item, progress);
    return {
      id: item.id,
      number,
      status,
      name: t('shtemaran.exerciseStatus', { number, status: t(`status.${status}`) }),
      isOpen: item.id === page.id,
    };
  });
  return (
    <NumberStrip items={items} openId={page.id} label={t('shtemaran.numbers')} onOpen={onOpen} />
  );
}

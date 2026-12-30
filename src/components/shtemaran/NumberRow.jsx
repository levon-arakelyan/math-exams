import { useTranslation } from 'react-i18next';
import { NUMBER_ROW } from '../../config/constants.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { formatPlace, getExerciseStatus, getIdParts } from '../../services/exercises.js';
import { NumberStrip } from '../NumberStrip.jsx';

/**
 * The numbers of the exercises that the filters found in the open section. `page` is the open one, and
 * with `hasPlaces`, because they are from several books, the numbers are their whole places there.
 */
export function NumberRow({ page, pages, hasPlaces, onOpen }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const items = pages.map((item) => {
    const number = hasPlaces ? formatPlace(t, getIdParts(item.id)) : item.exercise.number;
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
    <NumberStrip
      items={items}
      openId={page.id}
      label={t('shtemaran.numbers')}
      minWidth={hasPlaces ? NUMBER_ROW.MIN_WIDTH_PLACE : undefined}
      onOpen={onOpen}
    />
  );
}

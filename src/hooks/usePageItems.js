import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { getExerciseStatus } from '../services/exercises.js';
import { useProgress } from './useProgress.jsx';

/** The found questions or exercises, numbered from 1, as `items` of NumberStrip */
export function usePageItems(pages) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  return useMemo(
    () =>
      pages.map((page, i) => {
        const number = i + 1;
        const status = getExerciseStatus(page, progress);
        const key = page.exercise ? 'practice.jumpToExercise' : 'practice.jumpTo';
        return { id: page.id, number, status, name: t(key, { number, status: t(`status.${status}`) }) };
      }),
    [pages, progress, t],
  );
}

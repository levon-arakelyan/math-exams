import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PRINT } from '../config/constants.js';
import { shuffle, shuffleAnswers } from '../services/shuffle.js';
import { usePrint } from './usePrint.js';

/**
 * The PDF of `pages`, for DownloadModal and DownloadSheet. In some banks exercises are printed
 * whole, so `questionCount` can be larger than the number of questions that the filters found. `chosen` is
 * from useFilterNames. `description` tells which filters were used, and is empty without any.
 */
export function useDownload(pages, chosen) {
  const { t } = useTranslation();
  const { sheet, isPreparing, print } = usePrint();
  const [hasFailed, setHasFailed] = useState(false);

  const questionCount = (sheet?.pages ?? pages).flatMap(({ questions }) => questions).length;
  const description =
    chosen.length > 0
      ? t('print.description', {
          filters: chosen.map(({ name }) => name).join(PRINT.FILTER_SEPARATOR),
          count: questionCount,
        })
      : '';

  const start = async (options) => {
    try {
      const ordered = options.shuffle ? shuffle(pages) : pages;
      await print(options.shuffleAnswers ? shuffleAnswers(ordered) : ordered, {
        ...options,
        description,
      });
    } catch (reason) {
      console.error(reason);
      setHasFailed(true);
    }
  };

  return {
    sheet,
    isPreparing,
    questionCount,
    description,
    hasFailed,
    start,
    closeError: () => setHasFailed(false),
  };
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getTestDetails } from '../i18n/getTestName.js';
import { testLoader } from '../storage/bank.js';
import { usePrint } from './usePrint.js';

/**
 * Like useTestPdf, for a test made from the books. It has no original PDF, so `download` opens the
 * print window with `sheet`, which is for TestSheet.
 */
export function useCreatedTestPdf(test) {
  const { t } = useTranslation();
  const { sheet, isPreparing, print } = usePrint();
  const [hasFailed, setHasFailed] = useState(false);
  const name = getTestDetails(t, test);

  const download = async (options) => {
    try {
      const { pages, answers } = await testLoader.load(test.id);
      await print(pages, { answers, options, fileName: name });
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    }
  };

  return { name, sheet, isPreparing, hasFailed, download, closeError: () => setHasFailed(false) };
}

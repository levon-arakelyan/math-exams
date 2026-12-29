import { useState } from 'react';
import { usePrint } from './usePrint.js';

/**
 * Like useTestPdf, for a test without an original PDF. `download` opens the print window with
 * `sheet`, which is for TestSheet or AtestavorumSheet. The test is loaded by `loader`, and `name`
 * is also the name of the file.
 */
export function usePrintedTestPdf(loader, testId, name) {
  const { sheet, isPreparing, print } = usePrint();
  const [hasFailed, setHasFailed] = useState(false);

  const download = async (options) => {
    try {
      const { pages, answers } = await loader.load(testId);
      await print(pages, { answers, options, fileName: name });
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    }
  };

  return { name, sheet, isPreparing, hasFailed, download, closeError: () => setHasFailed(false) };
}

import { useTranslation } from 'react-i18next';
import { usePrintedTestPdf } from '../../hooks/usePrintedTestPdf.js';
import { useTestPdf } from '../../hooks/useTestPdf.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { testLoader } from '../../storage/bank.js';
import { TestSheet } from '../print/TestSheet.jsx';
import { DownloadButton } from './DownloadButton.jsx';

/** Only the real tests have an original PDF. The others are printed. */
export const DownloadTest = ({ test }) =>
  test.pdf ? <DownloadOriginal test={test} /> : <DownloadPrinted test={test} />;

const DownloadOriginal = ({ test }) => <DownloadButton pdf={useTestPdf(test)} />;

function DownloadPrinted({ test }) {
  const { t } = useTranslation();
  const { sheet, ...pdf } = usePrintedTestPdf(testLoader, test.id, getTestDetails(t, test));
  return (
    <>
      <DownloadButton pdf={pdf} />
      {sheet && <TestSheet test={test} {...sheet} />}
    </>
  );
}

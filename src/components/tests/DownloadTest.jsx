import { useTranslation } from 'react-i18next';
import { usePrintedTestPdf } from '../../hooks/usePrintedTestPdf.js';
import { useTestPdf } from '../../hooks/useTestPdf.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { testLoader } from '../../storage/bank.js';
import { TestSheet } from '../print/TestSheet.jsx';
import { DownloadButton } from './DownloadButton.jsx';

export const DownloadTest = ({ test }) =>
  test.isCreated ? <DownloadCreated test={test} /> : <DownloadOriginal test={test} />;

const DownloadOriginal = ({ test }) => <DownloadButton pdf={useTestPdf(test)} />;

function DownloadCreated({ test }) {
  const { t } = useTranslation();
  const { sheet, ...pdf } = usePrintedTestPdf(testLoader, test.id, getTestDetails(t, test));
  return (
    <>
      <DownloadButton pdf={pdf} />
      {sheet && <TestSheet test={test} {...sheet} />}
    </>
  );
}

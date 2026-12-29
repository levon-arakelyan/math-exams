import { useTranslation } from 'react-i18next';
import { TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { usePrintedTestPdf } from '../../hooks/usePrintedTestPdf.js';
import { atestavorumLoader } from '../../storage/bank.js';
import { AtestavorumSheet } from '../print/AtestavorumSheet.jsx';
import { DownloadButton } from '../tests/DownloadButton.jsx';

/** These tests have no answer blank. */
const CHOICES = [TEST_PDF_OPTION.ANSWERS];

/** The button that downloads the PDF of a test for teachers */
export function DownloadAtestavorum({ test }) {
  const { t } = useTranslation();
  const name = t('atestavorum.name', test);
  const { sheet, ...pdf } = usePrintedTestPdf(atestavorumLoader, test.id, name);
  return (
    <>
      <DownloadButton pdf={pdf} choices={CHOICES} />
      {sheet && <AtestavorumSheet name={name} {...sheet} />}
    </>
  );
}

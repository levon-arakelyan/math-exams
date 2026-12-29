import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { DEFAULT_TEST_PDF_OPTIONS, TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { useCreatedTestPdf } from '../../hooks/useCreatedTestPdf.js';
import { usePageState } from '../../hooks/usePageState.jsx';
import { useTestPdf } from '../../hooks/useTestPdf.js';
import { Modal } from '../Modal.jsx';
import { TestSheet } from '../print/TestSheet.jsx';

const OPTIONS_KEY = 'test-pdf-options';

export const DownloadTest = ({ test }) =>
  test.isCreated ? <DownloadCreated test={test} /> : <DownloadOriginal test={test} />;

const DownloadOriginal = ({ test }) => <DownloadButton pdf={useTestPdf(test)} />;

function DownloadCreated({ test }) {
  const { sheet, ...pdf } = useCreatedTestPdf(test);
  return (
    <>
      <DownloadButton pdf={pdf} />
      {sheet && <TestSheet test={test} {...sheet} />}
    </>
  );
}

/** The button that downloads the PDF of a test, and its modal with what to add to it. */
function DownloadButton({ pdf: { name, isPreparing, hasFailed, download, closeError } }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = usePageState(OPTIONS_KEY, DEFAULT_TEST_PDF_OPTIONS);
  const label = t('tests.pdf.download', { name });
  return (
    <>
      <button
        type="button"
        className="test-download"
        disabled={isPreparing}
        aria-haspopup="dialog"
        aria-busy={isPreparing}
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={isPreparing ? ICONS.LOADING : ICONS.DOWNLOAD} spin={isPreparing} />
      </button>
      {isOpen && (
        <Modal
          title={t('filters.download')}
          submitText={t('filters.downloadStart')}
          hasCancel
          onSubmit={() => download(options)}
          onClose={() => setIsOpen(false)}
        >
          <p className="download-note">{name}</p>
          {Object.values(TEST_PDF_OPTION).map((id) => (
            <div key={id} className="download-option">
              <label className="check-row is-domain">
                <input
                  type="checkbox"
                  checked={options[id]}
                  onChange={() => setOptions({ ...options, [id]: !options[id] })}
                />
                {t(`tests.pdf.options.${id}`)}
              </label>
            </div>
          ))}
        </Modal>
      )}
      {hasFailed && (
        <Modal title={t('filters.download')} submitText={t('modal.close')} onClose={closeError}>
          <p>{t('tests.pdf.error')}</p>
        </Modal>
      )}
    </>
  );
}

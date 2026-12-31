import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { DEFAULT_TEST_PDF_OPTIONS, TEST_PDF_OPTION } from '../../config/test-pdf.js';
import { usePageState } from '../../hooks/usePageState.jsx';
import { canDownload } from '../../storage/access.js';
import { Modal } from '../Modal.jsx';

const OPTIONS_KEY = 'test-pdf-options';
const ALL_OPTIONS = Object.values(TEST_PDF_OPTION);

/**
 * The button that downloads the PDF of a test, and its modal with what to add to it. `pdf` is from
 * useTestPdf or usePrintedTestPdf, and `choices` are the options that this PDF can have.
 * Students don't see it.
 */
export function DownloadButton({
  pdf: { name, isPreparing, hasFailed, download, closeError },
  choices = ALL_OPTIONS,
}) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = usePageState(OPTIONS_KEY, DEFAULT_TEST_PDF_OPTIONS);
  const label = t('tests.pdf.download', { name });
  if (!canDownload()) return null;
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
          {choices.map((id) => (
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

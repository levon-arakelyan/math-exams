import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { useBookDownload } from '../../hooks/useBookDownload.js';
import { Modal } from '../Modal.jsx';

/** A book in a list, with the button that downloads it. `path` is where it is in R2. */
export function LibraryBook({ path, name, megabytes }) {
  const { t } = useTranslation();
  const { percent, hasFailed, start, closeError } = useBookDownload(path, name);
  const isBusy = percent !== null;
  return (
    <li>
      <div className="library-book-text">
        <strong>{name}</strong>
        <span>{t('library.size', { megabytes })}</span>
      </div>
      <button
        type="button"
        className="button library-download"
        disabled={isBusy}
        aria-busy={isBusy}
        aria-label={t('library.downloadBook', { name })}
        onClick={start}
      >
        <FontAwesomeIcon icon={isBusy ? ICONS.LOADING : ICONS.DOWNLOAD} spin={isBusy} />
        {isBusy ? (
          t('library.progress', { percent })
        ) : (
          <span className="long-text">{t('library.download')}</span>
        )}
      </button>
      {hasFailed && (
        <Modal title={name} submitText={t('modal.close')} onClose={closeError}>
          <p>{t('library.error')}</p>
        </Modal>
      )}
    </li>
  );
}

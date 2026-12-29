import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../config/icons.js';

/**
 * A window above everything else, open as long as it is rendered. `onClose` is called when it has
 * closed, however that happened, and `onSubmit` before that if its submit button was used.
 * The buttons at the bottom stay visible while `children` scroll. Without `submitText` and `hasCancel`
 * there are none, because `children` have their own.
 */
export function Modal({
  title,
  submitText,
  hasCancel = false,
  className = '',
  onSubmit,
  onClose,
  children,
}) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  const close = () => dialogRef.current.close();
  // The form covers the whole window, so only the page around it is the dialog itself.
  const closeOutside = (event) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`modal ${className}`}
      aria-labelledby={titleId}
      onClick={closeOutside}
      onClose={onClose}
    >
      <form method="dialog" onSubmit={onSubmit}>
        <h2 id={titleId}>{title}</h2>
        <div className="modal-content">{children}</div>
        {(submitText || hasCancel) && (
          <div className="modal-actions">
            {hasCancel && (
              <button type="button" className="button" onClick={close}>
                {t('modal.cancel')}
              </button>
            )}
            {submitText && (
              <button type="submit" className="button is-primary">
                {submitText}
              </button>
            )}
          </div>
        )}
        {/* The last one, so that it isn't what gets the focus first. */}
        <button type="button" className="modal-close" aria-label={t('modal.close')} onClick={close}>
          <FontAwesomeIcon icon={ICONS.REMOVE} />
        </button>
      </form>
    </dialog>
  );
}

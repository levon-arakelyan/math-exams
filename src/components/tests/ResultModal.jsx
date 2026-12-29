import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../Modal.jsx';

/**
 * The result right after the test (`children`), above the test. Its button calls `onShowDetails`, and
 * closing it in any other way calls `onLeave`.
 */
export function ResultModal({ title, onShowDetails, onLeave, children }) {
  const { t } = useTranslation();
  // The window also closes after its button is pressed.
  const isLeaving = useRef(true);
  return (
    <Modal
      className="result-modal"
      title={title}
      submitText={t('tests.showDetails')}
      onSubmit={() => {
        isLeaving.current = false;
      }}
      onClose={() => (isLeaving.current ? onLeave() : onShowDetails())}
    >
      {children}
    </Modal>
  );
}

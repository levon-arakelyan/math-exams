import { useTranslation } from 'react-i18next';
import { Modal } from '../Modal.jsx';

/** Asks before the result of a test is replaced by a new attempt. */
export function RestartModal({ onRestart, onClose }) {
  const { t } = useTranslation();
  return (
    <Modal
      title={t('tests.restart')}
      submitText={t('tests.start')}
      hasCancel
      onSubmit={onRestart}
      onClose={onClose}
    >
      <p>{t('tests.restartNote')}</p>
    </Modal>
  );
}

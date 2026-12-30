import { useTranslation } from 'react-i18next';
import { Modal } from '../Modal.jsx';
import { PrintSheet } from './PrintSheet.jsx';

/**
 * What a question bank page needs for its PDF: its title, the printed questions, and a message if
 * they couldn't be prepared. `download` is from useDownload. Its `fileTitle` is the name of the PDF
 * instead of the exam, and `title` that of the page, if they are given.
 */
export function DownloadSheet({ exam, title, download }) {
  const { t } = useTranslation();
  const { sheet, questionCount, fileTitle, hasFailed, closeError } = download;
  return (
    <>
      {/* While printing, the browser suggests the title as the name of the PDF. */}
      <title>
        {sheet
          ? t('print.fileName', { title: fileTitle ?? exam.printTitle, count: questionCount })
          : (title ?? t('app.pageTitle', { exam: exam.name }))}
      </title>
      {hasFailed && (
        <Modal title={t('filters.download')} submitText={t('modal.close')} onClose={closeError}>
          <p>{t('print.error')}</p>
        </Modal>
      )}
      {sheet && <PrintSheet title={exam.printTitle} {...sheet} />}
    </>
  );
}

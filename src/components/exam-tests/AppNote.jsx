import { useTranslation } from 'react-i18next';
import { EXAM_TESTS } from '../../config/exam-tests.js';

/** Where to get the official app with full practice tests, for exams that have one */
export function AppNote({ examId }) {
  const { t } = useTranslation();
  const { appUrl } = EXAM_TESTS[examId];
  if (!appUrl) return null;
  return (
    <aside className="app-note">
      <div>
        <h3>{t(`examTests.app.${examId}.title`)}</h3>
        <p>{t(`examTests.app.${examId}.text`)}</p>
      </div>
      <a className="button" href={appUrl} target="_blank" rel="noreferrer">
        {t(`examTests.app.${examId}.link`)}
      </a>
    </aside>
  );
}

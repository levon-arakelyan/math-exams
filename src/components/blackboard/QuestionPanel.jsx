import { useTranslation } from 'react-i18next';
import { PageText } from '../PageText.jsx';

/** The current page next to the drawing. */
export function QuestionPanel({ page }) {
  const { t } = useTranslation();
  return (
    <section key={page.id} className="blackboard-question" aria-label={t('blackboard.question')}>
      <PageText page={page} />
    </section>
  );
}

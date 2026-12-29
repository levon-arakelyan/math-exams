import { useTranslation } from 'react-i18next';

/** `part` is one of LESSON_PART. */
export function LessonSection({ part, children }) {
  const { t } = useTranslation();
  return (
    <section id={part} className="lesson-section">
      <h3>{t(`lesson.${part}`)}</h3>
      {children}
    </section>
  );
}

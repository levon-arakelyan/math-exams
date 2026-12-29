import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { useLoaded } from '../../hooks/useLoaded.js';
import { getLessonForExam } from '../../services/topic-list.js';
import { getTopicName, getTopicSummary } from '../../services/topic-structure.js';
import { lessonLoader } from '../../storage/bank.js';
import { Notice } from '../Notice.jsx';
import { LessonBody } from '../topics/LessonBody.jsx';

/** The lesson of a topic on the right side, above the exercise. Open as long as it is rendered. */
export function LessonPanel({ exam, topicId, onClose }) {
  const { t, i18n } = useTranslation();
  const { data: lessons, error } = useLoaded(lessonLoader, i18n.language);
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  }, []);

  const close = () => dialogRef.current.close();
  // The content covers the whole panel, so only the page around it is the dialog itself.
  const closeOutside = (event) => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="lesson-panel"
      aria-labelledby={titleId}
      onClick={closeOutside}
      onClose={onClose}
    >
      <div className="lesson-panel-content">
        <header>
          <div>
            <h2 id={titleId}>{getTopicName(topicId, i18n.language)}</h2>
            <p>{getTopicSummary(topicId, i18n.language)}</p>
          </div>
          <button type="button" aria-label={t('modal.close')} onClick={close}>
            <FontAwesomeIcon icon={ICONS.REMOVE} />
          </button>
        </header>
        <article className="lesson">
          {lessons ? (
            <LessonBody lesson={getLessonForExam(lessons[topicId], exam.id)} />
          ) : (
            <Notice isError={Boolean(error)}>{t(error ? 'lesson.loadError' : 'app.loading')}</Notice>
          )}
        </article>
      </div>
    </dialog>
  );
}

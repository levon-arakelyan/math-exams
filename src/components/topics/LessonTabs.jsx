import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

/** The parts of a lesson, above it. `currentId` is the one that is being read. */
export function LessonTabs({ ids, currentId, onOpen }) {
  const { t } = useTranslation();
  const stripRef = useRef(null);
  const currentRef = useRef(null);

  // On phones they don't all fit, so the current one moves to the middle.
  useEffect(() => {
    const strip = stripRef.current;
    const tab = currentRef.current;
    if (tab) strip.scrollLeft = tab.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2;
  }, [currentId]);

  return (
    <nav ref={stripRef} className="lesson-tabs" aria-label={t('lesson.parts')}>
      {ids.map((id) => (
        <button
          key={id}
          ref={id === currentId ? currentRef : undefined}
          type="button"
          aria-current={id === currentId ? 'true' : undefined}
          onClick={() => onOpen(id)}
        >
          {t(`lesson.tabs.${id}`)}
        </button>
      ))}
    </nav>
  );
}

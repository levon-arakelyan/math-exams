import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { lazy, Suspense, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { Notice } from '../Notice.jsx';

/** Drawing needs a large package, so it is downloaded when the blackboard is first opened. */
const Board = lazy(() =>
  import('./Board.jsx').catch((error) => {
    console.error(error);
    return { default: BoardError };
  }),
);

/**
 * The button that opens the blackboard, and the blackboard itself, which covers the page of the
 * site. `page` is the current question or exercise, which can be shown next to the drawing.
 * `allowedTools` limits the geometry tools, `drawingKey` separates its drawing from others, and
 * `children` are shown in the toolbar.
 */
export function Blackboard({ page, allowedTools, drawingKey, children }) {
  const { t, i18n } = useTranslation();
  const buttonRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  const close = () => {
    setIsOpen(false);
    buttonRef.current.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="button is-icon"
        aria-label={t('blackboard.title')}
        title={t('blackboard.title')}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.BLACKBOARD} />
        <span className="long-text">{t('blackboard.title')}</span>
      </button>
      {isOpen &&
        createPortal(
          <section
            role="dialog"
            className="blackboard"
            aria-label={t('blackboard.title')}
            lang={i18n.language}
          >
            <Suspense fallback={<Notice>{t('app.loading')}</Notice>}>
              <Board
                page={page}
                allowedTools={allowedTools}
                drawingKey={drawingKey}
                onClose={close}
              >
                {children}
              </Board>
            </Suspense>
          </section>,
          document.body,
        )}
    </>
  );
}

function BoardError({ onClose }) {
  const { t } = useTranslation();
  return (
    <Notice isError>
      {t('blackboard.loadError')}{' '}
      <button type="button" className="link-button" onClick={onClose}>
        {t('blackboard.close')}
      </button>
    </Notice>
  );
}

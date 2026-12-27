import { lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useIsBeside } from '../../hooks/useIsBeside.js';
import { usePageState } from '../../hooks/usePageState.jsx';
import { Notice } from '../Notice.jsx';

const SHARED_DRAWING = 'blackboard';

/** Drawing needs a large package, so it is downloaded when the blackboard is first opened. */
const Board = lazy(() =>
  import('./Board.jsx').catch((error) => {
    console.error(error);
    return { default: BoardError };
  }),
);

/**
 * The blackboard: next to the questions, or over the whole page of the site. It has to be in a
 * BoardSplit. `board` is from
 * useBlackboard. `page` is the current question or exercise, which can be shown over the drawing
 * where the board covers it. `allowedTools` limits the geometry tools. Without a `drawingKey`, the
 * drawing is the same in all exams until the page is reloaded, and `children` are shown in the toolbar of a board that covers the page.
 */
export function Blackboard({ board, page, allowedTools, drawingKey = SHARED_DRAWING, children }) {
  const { t, i18n } = useTranslation();
  const isBeside = useIsBeside();
  const [saved, setSaved] = usePageState(drawingKey, null);

  const section = (
    <section
      role={isBeside ? 'region' : 'dialog'}
      className={isBeside ? 'blackboard is-beside' : 'blackboard'}
      aria-label={t('blackboard.title')}
      lang={i18n.language}
    >
      <Suspense fallback={<Notice>{t('app.loading')}</Notice>}>
        <Board
          page={page}
          isBeside={isBeside}
          allowedTools={allowedTools}
          saved={saved}
          onSave={setSaved}
          onClose={board.close}
        >
          {children}
        </Board>
      </Suspense>
    </section>
  );
  return isBeside ? section : createPortal(section, document.body);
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

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { NARROW_SCREEN } from '../../config/constants.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';
import { ResizableSheets } from './ResizableSheets.jsx';

const VIEW = { BOOKLET: 'booklet', BLANK: 'blank' };

/**
 * The booklet and the answer blank, side by side. On narrower screens only one of them is visible.
 * The other props are those of the answer blank.
 */
export function TestSheets({ pages, pageIndex, onOpenPage, renderAfter, ...blank }) {
  const { t } = useTranslation();
  const [view, setView] = useState(VIEW.BOOKLET);
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  const sheetsRef = useRef(null);

  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const openPage = (index) => {
    flushSync(() => {
      onOpenPage(index);
      setView(VIEW.BOOKLET);
    });
    sheetsRef.current.scrollIntoView({ block: 'start' });
  };
  const openQuestion = (number) =>
    openPage(pages.findIndex(({ questions }) => questions.some((item) => item.number === number)));

  const booklet = (
    <Booklet pages={pages} index={pageIndex} onOpenPage={openPage} renderAfter={renderAfter} />
  );
  const answerBlank = <AnswerBlank {...blank} onOpen={openQuestion} />;

  return (
    <>
      <div className="test-views" role="group" aria-label={t('tests.views')}>
        {Object.values(VIEW).map((id) => (
          <button
            key={id}
            type="button"
            className="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {t(`tests.${id}Short`)}
          </button>
        ))}
      </div>
      <div ref={sheetsRef} className="test-sheets" data-view={view}>
        {isNarrow ? (
          <>
            {booklet}
            {answerBlank}
          </>
        ) : (
          <ResizableSheets booklet={booklet} blank={answerBlank} />
        )}
      </div>
    </>
  );
}

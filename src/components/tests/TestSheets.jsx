import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { BLANK_SIDE } from '../../config/tests.js';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';

const VIEW = { BOOKLET: 'booklet', BLANK: 'blank' };

/**
 * The booklet and the answer blank, side by side. An open `blackboard` takes the place of the blank.
 * On narrower screens only one of them is visible. The other props are those of the answer blank.
 */
export function TestSheets({ pages, pageIndex, onOpenPage, renderAnswer, renderAfter, blackboard, ...blank }) {
  const { t } = useTranslation();
  const [view, setView] = useState(VIEW.BOOKLET);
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
    <Booklet
      pages={pages}
      index={pageIndex}
      onOpenPage={openPage}
      renderAnswer={renderAnswer}
      renderAfter={renderAfter}
    />
  );
  const blankSide = {
    id: VIEW.BLANK,
    content: <AnswerBlank {...blank} onOpen={openQuestion} />,
    sizes: BLANK_SIDE,
    dividerLabel: t('tests.divider'),
    showLabel: t('tests.showBlank'),
  };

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
        <BoardSplit blackboard={blackboard} otherSide={blankSide}>
          {booklet}
        </BoardSplit>
      </div>
    </>
  );
}

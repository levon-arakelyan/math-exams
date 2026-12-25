import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';

const VIEW = { BOOKLET: 'booklet', BLANK: 'blank' };

/**
 * The booklet and the answer blank, side by side. On narrower screens only one of them is visible.
 * The other props are those of the answer blank.
 */
export function TestSheets({ pages, pageIndex, onOpenPage, renderAfter, ...blank }) {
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
  /** On a narrow screen the blank opens at the questions that are open in the booklet. */
  const openView = (id) => {
    flushSync(() => setView(id));
    if (id === VIEW.BLANK) {
      sheetsRef.current
        .querySelector('.blank-number.is-current')
        .scrollIntoView({ block: 'center', inline: 'center' });
    }
  };
  const openQuestion = (number) =>
    openPage(pages.findIndex(({ questions }) => questions.some((item) => item.number === number)));

  return (
    <>
      <div className="test-views" role="group" aria-label={t('tests.views')}>
        {Object.values(VIEW).map((id) => (
          <button
            key={id}
            type="button"
            className="button"
            aria-pressed={view === id}
            onClick={() => openView(id)}
          >
            {t(`tests.${id}Short`)}
          </button>
        ))}
      </div>
      <div ref={sheetsRef} className="test-sheets" data-view={view}>
        <Booklet
          pages={pages}
          index={pageIndex}
          onOpenPage={openPage}
          renderAfter={renderAfter}
        />
        <AnswerBlank
          {...blank}
          currentNumbers={pages[pageIndex].questions.map(({ number }) => number)}
          onOpen={openQuestion}
        />
      </div>
    </>
  );
}

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The numbers of all questions. The ones on the current page are marked. `getState` returns
 * { className, label } for a number.
 */
export function QuestionNumbers({ pages, index, getState, onOpenPage }) {
  const { t } = useTranslation();
  const rowRef = useRef(null);

  // On phones the row scrolls sideways.
  useEffect(() => {
    const row = rowRef.current;
    const [first] = row.querySelectorAll('[aria-current]');
    row.scrollTo({ left: first.offsetLeft - (row.clientWidth - first.offsetWidth) / 2 });
  }, [index]);

  return (
    <nav ref={rowRef} className="question-numbers" aria-label={t('atestavorum.numbers')}>
      {pages.flatMap((page, pageIndex) =>
        page.questions.map(({ number }) => {
          const { className, label } = getState(number);
          return (
            <button
              key={number}
              type="button"
              className={`jump ${className}`}
              aria-label={t('atestavorum.openQuestion', { number, status: label })}
              aria-current={pageIndex === index ? 'true' : undefined}
              onClick={() => onOpenPage(pageIndex)}
            >
              {number}
            </button>
          );
        }),
      )}
    </nav>
  );
}

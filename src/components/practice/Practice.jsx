import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ExerciseCard } from './ExerciseCard.jsx';
import { QuestionCard } from './QuestionCard.jsx';
import { QuestionNavigator } from './QuestionNavigator.jsx';

/** One page (a question or an exercise) at a time, with a row of squares above and below it. */
export function Practice({ pages, pageId, isBankEmpty, onOpenPage }) {
  const { t, i18n } = useTranslation();
  const rootRef = useRef(null);
  // The first page is shown when the current one doesn't match the filters.
  const index = Math.max(0, pages.findIndex(({ id }) => id === pageId));
  const page = pages[index];

  const goTo = (nextIndex) => {
    flushSync(() => onOpenPage(pages[nextIndex].id));
    rootRef.current.scrollIntoView({ block: 'start' });
  };
  const navigator = (label) => (
    <QuestionNavigator label={label} pages={pages} index={index} onSelect={goTo} />
  );

  return (
    <main ref={rootRef} className="practice" lang={i18n.language}>
      {page ? (
        <>
          {navigator(t('practice.topNavigator'))}
          {page.exercise ? (
            <ExerciseCard key={page.id} exercise={page.exercise} questions={page.questions} />
          ) : (
            <QuestionCard key={page.id} question={page.questions[0]} />
          )}
          {navigator(t('practice.bottomNavigator'))}
        </>
      ) : (
        <div className="empty">
          <h2>{t(isBankEmpty ? 'practice.emptyBank' : 'practice.noMatches')}</h2>
          <p>{t(isBankEmpty ? 'practice.emptyBankHint' : 'practice.noMatchesHint')}</p>
        </div>
      )}
    </main>
  );
}

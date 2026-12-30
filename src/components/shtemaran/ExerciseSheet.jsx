import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { countHidden, getQuestionNumber } from '../../services/exercises.js';
import { AnswerWindowButton } from '../practice/AnswerWindowButton.jsx';
import { ExerciseParts } from '../practice/ExerciseParts.jsx';
import { ExerciseQuestion } from '../practice/ExerciseQuestion.jsx';
import { ExerciseHead } from './ExerciseHead.jsx';
import { ExercisePager } from './ExercisePager.jsx';
import { NumberRow } from './NumberRow.jsx';
import { TopicLinks } from './TopicLinks.jsx';

/**
 * The open exercise, with the numbers of its section above it and the way to the next one below it.
 * `bank` is from useShtemaran, `answerWindow` from useAnswerWindow, and `clear` is the button that is offered when nothing is found.
 */
export function ExerciseSheet({ exam, bank, answerWindow, clear, onOpenTopic }) {
  const { t } = useTranslation();
  const { page, pages, section, index, goTo } = bank;
  const { host } = answerWindow;
  const scrollRef = useRef(null);
  /** The question that is shown where they are shown one at a time */
  const [step, setStep] = useState({ pageId: null, index: 0 });
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    host?.scrollTo(0, 0);
  }, [page?.id, host]);

  if (!page) {
    return (
      <div className="empty">
        <h2>{t('practice.noMatches')}</h2>
        <p>{t('practice.noMatchesHint')}</p>
        <p>{clear}</p>
      </div>
    );
  }
  const hiddenCount = countHidden(page);
  return (
    <>
      <NumberRow
        page={page}
        pages={bank.sectionPages}
        hasPlaces={bank.isMerged}
        onOpen={bank.openPage}
      />
      <ExerciseParts
        page={page}
        scrollRef={scrollRef}
        answerWindow={answerWindow}
        head={<ExerciseHead page={page} section={section} />}
        questions={page.questions.map((question, i) => (
          <ExerciseQuestion key={question.id} question={question} label={getQuestionNumber(question, i)}>
            <TopicLinks exam={exam} question={question} onOpen={onOpenTopic} />
          </ExerciseQuestion>
        ))}
        footer={
          hiddenCount > 0 && (
            <p className="hidden-questions">
              {t('shtemaran.hidden', { count: hiddenCount })}
              <button type="button" onClick={bank.showAll}>
                {t('shtemaran.showAll')}
              </button>
            </p>
          )
        }
        index={step.pageId === page.id ? Math.min(step.index, page.questions.length - 1) : 0}
        onStep={(index) => setStep({ pageId: page.id, index })}
      />
      <ExercisePager index={index} count={pages.length} onSelect={goTo}>
        <AnswerWindowButton answerWindow={answerWindow} />
      </ExercisePager>
    </>
  );
}

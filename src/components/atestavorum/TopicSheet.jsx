import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePageItems } from '../../hooks/usePageItems.js';
import { NumberStrip } from '../NumberStrip.jsx';
import { AnswerWindowButton } from '../practice/AnswerWindowButton.jsx';
import { ExerciseParts } from '../practice/ExerciseParts.jsx';
import { ExerciseQuestion } from '../practice/ExerciseQuestion.jsx';
import { ExercisePager } from '../shtemaran/ExercisePager.jsx';
import { TopicLinks } from '../shtemaran/TopicLinks.jsx';

/**
 * The open questions about a topic: one, or several with a shared condition. They have the year of
 * their test and their numbers in it. `pages` are from createPages, and `answerWindow` is from
 * useAnswerWindow.
 */
export function TopicSheet({ exam, pages, index, answerWindow, onOpenPage, onOpenTopic }) {
  const { t } = useTranslation();
  const items = usePageItems(pages);
  const page = pages[index];
  const { host } = answerWindow;
  const scrollRef = useRef(null);
  /** The question that is shown where they are shown one at a time */
  const [step, setStep] = useState({ pageId: null, index: 0 });
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    host?.scrollTo(0, 0);
  }, [page.id, host]);

  return (
    <>
      <NumberStrip
        items={items}
        openId={page.id}
        label={t('practice.navigator')}
        onOpen={onOpenPage}
      />
      <ExerciseParts
        page={page}
        scrollRef={scrollRef}
        answerWindow={answerWindow}
        head={
          <header className="exercise-head">
            <h2>{t('atestavorum.name', page.exercise)}</h2>
          </header>
        }
        questions={page.questions.map((question) => (
          <ExerciseQuestion key={question.id} question={question} label={question.number}>
            <TopicLinks exam={exam} question={question} onOpen={onOpenTopic} />
          </ExerciseQuestion>
        ))}
        index={step.pageId === page.id ? step.index : 0}
        onStep={(next) => setStep({ pageId: page.id, index: next })}
      />
      <ExercisePager
        index={index}
        count={pages.length}
        onSelect={(position) => onOpenPage(pages[position].id)}
      >
        <AnswerWindowButton answerWindow={answerWindow} />
      </ExercisePager>
    </>
  );
}

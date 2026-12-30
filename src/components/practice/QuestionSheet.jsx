import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { EXERCISE, NUMBER_ROW } from '../../config/constants.js';
import { getDomainOfSkill, getSkill } from '../../config/taxonomy.js';
import { usePageItems } from '../../hooks/usePageItems.js';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { NumberStrip } from '../NumberStrip.jsx';
import { ExercisePager } from '../shtemaran/ExercisePager.jsx';
import { TopicLinks } from '../shtemaran/TopicLinks.jsx';
import { AnswerArea } from './AnswerArea.jsx';
import { AnswerWindowButton } from './AnswerWindowButton.jsx';
import { ExerciseParts } from './ExerciseParts.jsx';

/**
 * The open question, with the numbers of the found ones above it and the way to the next one below
 * it. Its text stays at the top like the condition of an exercise. `pages` have one question each,
 * and `page` is the open one from toExercisePage. `head` is above the text, the skill if it is left
 * out. `answerWindow` is from useAnswerWindow, and `clear` is the button that is offered when nothing
 * is found.
 */
export function QuestionSheet({
  exam,
  pages,
  page,
  index,
  head,
  answerWindow,
  isBankEmpty,
  clear,
  onOpenPage,
  onOpenTopic,
}) {
  const { t } = useTranslation();
  const items = usePageItems(pages);
  const { host } = answerWindow;
  const scrollRef = useRef(null);
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    host?.scrollTo(0, 0);
  }, [page?.id, host]);

  if (!page) {
    return (
      <div className="empty">
        <h2>{t(isBankEmpty ? 'practice.emptyBank' : 'practice.noMatches')}</h2>
        <p>{t(isBankEmpty ? 'practice.emptyBankHint' : 'practice.noMatchesHint')}</p>
        {!isBankEmpty && <p>{clear}</p>}
      </div>
    );
  }
  const [question] = page.questions;
  return (
    <>
      <NumberStrip
        items={items}
        openId={page.id}
        label={t('practice.navigator')}
        onOpen={onOpenPage}
        minWidth={
          pages.length > NUMBER_ROW.MAX_SHORT_NUMBER ? NUMBER_ROW.MIN_WIDTH_WIDE : undefined
        }
      />
      <ExerciseParts
        page={page}
        scrollRef={scrollRef}
        answerWindow={answerWindow}
        head={head ?? <QuestionHead question={question} />}
        questions={[
          <div key={question.id} className="exercise-body single-answer">
            <AnswerArea question={question} optionColumns={EXERCISE.SEPARATE_OPTION_COLUMNS} />
            <TopicLinks exam={exam} question={question} onOpen={onOpenTopic} />
          </div>,
        ]}
        index={0}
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

/** The domain and the difficulty in one row, and the skill below them. */
function QuestionHead({ question: { skill, difficulty } }) {
  const name = getSkill(skill)?.name;
  return (
    <header className="exercise-head">
      <div className="question-domain">
        <p>{getDomainOfSkill(skill)?.name}</p>
        <DifficultyMeter difficultyId={difficulty} />
      </div>
      <h2 title={name}>{name}</h2>
    </header>
  );
}

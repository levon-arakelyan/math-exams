import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BOOKLET_NUMBERS } from '../../config/tests.js';
import { getStickyHeight } from '../../hooks/useStickyText.js';
import { Markup } from '../Markup.jsx';
import { NumberStrip } from '../NumberStrip.jsx';
import { AnswerWindowButton } from '../practice/AnswerWindowButton.jsx';
import { ExerciseParts } from '../practice/ExerciseParts.jsx';
import { ExercisePager } from '../shtemaran/ExercisePager.jsx';
import { NumberFold } from './NumberFold.jsx';

/**
 * The questions of the test, one task with all its questions at a time. `booklet` is from useBooklet,
 * and `answerWindow` from useAnswerWindow.
 * `numbers` are the questions in the row above, and only their tasks can be opened. `getStatus`
 * returns the look of a number and `getStatusName` its name. `renderAnswer` returns what is below a
 * question, and `legend` is below the numbers. With `canCloseNumbers`,
 * a button hides both.
 */
export function Booklet({
  pages,
  booklet,
  answerWindow,
  numbers,
  getStatus,
  getStatusName,
  renderAnswer,
  legend,
  canCloseNumbers = false,
}) {
  const { t } = useTranslation();
  const { page, open, openQuestion } = booklet;
  const cardRef = useRef(null);
  const scrollRef = useRef(null);
  const { host, isBeside } = answerWindow;

  useEffect(() => {
    // The questions can be in the window next to the condition.
    const scroller = (isBeside && host) || scrollRef.current;
    scroller.scrollTo(0, 0);
    // In a low window the result is taller than it, and the beginning of the task can be above.
    if (cardRef.current.getBoundingClientRect().top < 0) cardRef.current.scrollIntoView();
    // The first question stays below the condition that it belongs to.
    // Unlike scrollIntoView, this doesn't scroll the page around it.
    const question = scroller.querySelector('[data-open]');
    if (question?.previousElementSibling?.matches('section')) {
      const top = scroller.getBoundingClientRect().top + getStickyHeight(scroller);
      scroller.scrollTo(0, question.getBoundingClientRect().top - top);
    }
  }, [open, host, isBeside]);

  const isShown = ({ number }) => numbers.includes(number);
  const shownPages = pages.filter(({ questions }) => questions.some(isShown));

  const items = numbers.map((number) => {
    const status = getStatus(number);
    return {
      id: number,
      number,
      status,
      name: t('tests.questionStatus', { number, status: getStatusName(status) }),
      isOpen: page.questions.some((question) => question.number === number),
    };
  });

  const strip = (
    <NumberStrip
      items={items}
      openId={open.number}
      label={t('tests.numbers')}
      onOpen={openQuestion}
      grid={BOOKLET_NUMBERS}
    >
      {legend}
    </NumberStrip>
  );

  return (
    <section ref={cardRef} className="booklet" aria-label={t('tests.booklet')}>
      {canCloseNumbers ? <NumberFold>{strip}</NumberFold> : strip}
      <ExerciseParts
        page={page}
        scrollRef={scrollRef}
        answerWindow={answerWindow}
        questions={page.questions.map((question) => (
          <section
            key={question.id}
            className="exercise-question"
            data-open={question.number === open.number ? '' : undefined}
          >
            <span className="exercise-number">{question.number}</span>
            <div className="exercise-body">
              <Markup source={question.question} figures={question.figures} />
              {renderAnswer(question)}
            </div>
          </section>
        ))}
        index={page.questions.findIndex(({ number }) => number === open.number)}
        onStep={(index) => openQuestion(page.questions[index].number)}
      />
      <ExercisePager
        index={shownPages.indexOf(page)}
        count={shownPages.length}
        onSelect={(index) => openQuestion(shownPages[index].questions.find(isShown).number)}
      >
        <AnswerWindowButton answerWindow={answerWindow} />
      </ExercisePager>
    </section>
  );
}

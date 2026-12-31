import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ALL_QUESTIONS } from '../../config/atestavorum.js';
import { STATUS } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { SCORE } from '../../config/tests.js';
import { useOpenQuestion } from '../../hooks/useOpenQuestion.js';
import { Markup } from '../Markup.jsx';
import { QuestionFilters } from './QuestionFilters.jsx';
import { QuestionNumbers } from './QuestionNumbers.jsx';

/**
 * The numbers of all questions, and below them one question at a time. `pages` have one question
 * each. `getStatus` returns the status of a number, and `filters` are the statuses that can be
 * chosen. After the test, `isFinished` is true and the questions have their points. `isMarked` tells which
 * numbers have a flag, and `renderHead` returns what stands next to the title of a question.
 */
export function Paper({
  pages,
  index,
  getStatus,
  filters,
  isFinished = false,
  isMarked,
  onOpenPage,
  renderHead,
  renderAnswer,
}) {
  const { t } = useTranslation();
  const scrollRef = useRef(null);
  const cardRef = useRef(null);
  const [filter, setFilter] = useState(ALL_QUESTIONS);

  const items = pages.map(({ questions: [{ number }] }, i) => ({
    index: i,
    number,
    status: getStatus(number),
    isMarked: isMarked?.(number) ?? false,
  }));
  const isMatching = (item, one) => one === ALL_QUESTIONS || item.status === one;
  // An answer must not make the open question disappear.
  const shown = items.filter((item) => item.index === index || isMatching(item, filter));
  const position = shown.findIndex((item) => item.index === index);

  const open = (pageIndex) => {
    flushSync(() => onOpenPage(pageIndex));
    // Where the numbers and the question scroll together, the question could be out of sight. Only they
    // scroll, not the page around them.
    const [scroll, card] = [scrollRef.current, cardRef.current];
    scroll.scrollTop += card.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
  };
  const changeFilter = (one) => {
    setFilter(one);
    if (!isMatching(items[index], one)) onOpenPage(items.find((item) => isMatching(item, one)).index);
  };
  const { id, exercise, questions } = pages[index];
  const [question] = questions;
  useOpenQuestion(question.id ?? String(question.number));
  const previous = shown[position - 1];
  const next = shown[position + 1];

  return (
    <section className="paper" aria-label={t('atestavorum.questions')}>
      <div ref={scrollRef} className="paper-scroll">
        <div className="paper-panel">
          <div className="paper-panel-head">
            <QuestionFilters
              filters={filters}
              filter={filter}
              statuses={items.map(({ status }) => status)}
              onChange={changeFilter}
            />
          </div>
          <QuestionNumbers
            items={shown}
            index={index}
            isFinished={isFinished}
            onOpen={open}
          />
        </div>
        <article key={id} ref={cardRef} className="paper-card">
          <header className="paper-card-head">
            <h2>{t('atestavorum.question', question)}</h2>
            {renderHead?.(question)}
            {isFinished && <QuestionPoints status={items[index].status} />}
          </header>
          <div className="paper-card-body">
            <div className="paper-text">
              {exercise && (
                <div className="paper-condition">
                  <p className="hint">{t('atestavorum.condition')}</p>
                  <Markup source={exercise.condition} figures={exercise.figures} />
                </div>
              )}
              <Markup source={question.question} figures={question.figures} />
            </div>
            <div className="paper-answer">{renderAnswer(question)}</div>
          </div>
        </article>
      </div>
      <div className="paper-steps">
        <button
          type="button"
          className="button"
          disabled={!previous}
          onClick={() => open(previous.index)}
        >
          <FontAwesomeIcon icon={ICONS.STEP_BACK} />
          {t('atestavorum.previous')}
        </button>
        <span className="hint">
          {t('atestavorum.position', { position: position + 1, count: shown.length })}
        </span>
        <button type="button" className="button" disabled={!next} onClick={() => open(next.index)}>
          {t('atestavorum.next')}
          <FontAwesomeIcon icon={ICONS.STEP_FORWARD} />
        </button>
      </div>
    </section>
  );
}

function QuestionPoints({ status }) {
  const { t } = useTranslation();
  const points = status === STATUS.CORRECT ? SCORE.RIGHT : 0;
  return (
    <>
      <span className={`paper-badge is-${status}`}>
        <FontAwesomeIcon icon={ICONS.STATUS[status]} />
        {t(`atestavorum.statuses.${status}`)}
      </span>
      <span className="hint">{t('atestavorum.questionPoints', { points, max: SCORE.RIGHT })}</span>
    </>
  );
}

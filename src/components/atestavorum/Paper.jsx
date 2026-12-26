import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { PageText } from '../PageText.jsx';
import { QuestionNumbers } from './QuestionNumbers.jsx';

/** The numbers of all questions, and below them one task at a time. */
export function Paper({ pages, index, getState, onOpenPage, renderAnswer }) {
  const { t } = useTranslation();
  const paperRef = useRef(null);
  const page = pages[index];

  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const openPage = (target) => {
    flushSync(() => onOpenPage(target));
    paperRef.current.scrollIntoView({ block: 'start' });
  };
  const step = (icon, title, target) => (
    <button
      type="button"
      className="button"
      disabled={!pages[target]}
      onClick={() => openPage(target)}
    >
      {icon === ICONS.PREVIOUS && <FontAwesomeIcon icon={icon} />}
      {title}
      {icon === ICONS.NEXT && <FontAwesomeIcon icon={icon} />}
    </button>
  );

  return (
    <section ref={paperRef} className="practice paper" aria-label={t('atestavorum.questions')}>
      <QuestionNumbers pages={pages} index={index} getState={getState} onOpenPage={openPage} />
      <article key={page.id} className="card is-exercise">
        <PageText page={page} renderAnswer={renderAnswer} />
      </article>
      <div className="paper-steps">
        {step(ICONS.PREVIOUS, t('atestavorum.previous'), index - 1)}
        {step(ICONS.NEXT, t('atestavorum.next'), index + 1)}
      </div>
    </section>
  );
}

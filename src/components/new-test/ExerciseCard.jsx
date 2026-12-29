import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { EXERCISE_KIND } from '../../config/created-tests.js';
import { Markup } from '../Markup.jsx';
import { AddButton } from './AddButton.jsx';

/**
 * An exercise that can be added to a new test: its condition and its questions. The answers to
 * choose from are shown when they are opened. `onToggle` adds or removes it. It is missing while the
 * exercise can't be added, and `reason` says why.
 */
export function ExerciseCard({ page, isChosen, isUsed, onToggle, reason }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { exercise, kind, questions } = page;
  return (
    <article className={isChosen ? 'new-test-exercise is-chosen' : 'new-test-exercise'}>
      <header>
        <div>
          <h3>{t('shtemaran.path.exercise', { number: exercise.number })}</h3>
          {isUsed && <span className="new-test-used">{t('newTest.used')}</span>}
        </div>
        <AddButton
          isAdded={isChosen}
          disabled={!onToggle}
          title={reason}
          onClick={onToggle}
        />
      </header>
      <Markup source={exercise.condition} figures={exercise.figures} />
      <ol>
        {questions.map(({ id, question, options, figures }) => (
          <li key={id}>
            <Markup source={question} figures={figures} />
            {isOpen && (
              <ol className="new-test-options">
                {options.map(({ letter, content }) => (
                  <li key={letter}>
                    <Markup source={content} figures={figures} />
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
      {kind === EXERCISE_KIND.CHOICE && (
        <button
          type="button"
          className="link-button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {t(isOpen ? 'newTest.hideOptions' : 'newTest.showOptions')}
        </button>
      )}
    </article>
  );
}

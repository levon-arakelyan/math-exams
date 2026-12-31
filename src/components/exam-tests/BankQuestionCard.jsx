import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getSkill } from '../../config/taxonomy.js';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { Markup } from '../Markup.jsx';
import { AddButton } from '../new-test/AddButton.jsx';

/**
 * A question of SAT or ACT that can be added to a new test. `onToggle` adds or removes it. It is missing
 * while the question can't be added, and `reason` says why.
 */
export function BankQuestionCard({ item, isChosen, isUsed, onToggle, reason }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { question, options, figures } = item.question;
  return (
    <article className={isChosen ? 'new-test-exercise is-chosen' : 'new-test-exercise'}>
      <header>
        <div>
          <h3>
            {t('examTests.newTest.place', { name: getSkill(item.skill).name, number: item.number })}
          </h3>
          <DifficultyMeter difficultyId={item.difficulty} />
          {isUsed && <span className="new-test-used">{t('newTest.used')}</span>}
        </div>
        <AddButton isAdded={isChosen} disabled={!onToggle} title={reason} onClick={onToggle} />
      </header>
      <Markup source={question} figures={figures} />
      {isOpen && (
        <ol className="new-test-options is-lettered">
          {options.map(({ letter, content }) => (
            <li key={letter}>
              <Markup source={content} figures={figures} />
            </li>
          ))}
        </ol>
      )}
      {options.length > 0 && (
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

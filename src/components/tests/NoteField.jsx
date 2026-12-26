import { useTranslation } from 'react-i18next';
import { BLANK, NOT_DIGITS, QUESTION_TYPE, STATEMENT_ANSWER } from '../../config/tests.js';
import { findSection, getStatementKeys } from '../../services/test-blank.js';
import { Choices } from '../Choices.jsx';
import { Markup } from '../Markup.jsx';

/**
 * Where the answer of a question can be noted in the booklet. `notes` have the same keys as the
 * marks on the blank, and `onChange(key, value)` changes one of them.
 */
export function NoteField({ question, notes, onChange }) {
  const { t } = useTranslation();
  const { number } = question;
  const key = String(number);
  const change = (value) => onChange(key, value);

  switch (findSection(number).type) {
    case QUESTION_TYPE.CHOICE:
      return <Choices question={question} answer={notes[key]} onChange={change} />;
    case QUESTION_TYPE.STATEMENTS:
      return <Statements question={question} notes={notes} onChange={onChange} />;
    default:
      return (
        <input
          className="input test-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={BLANK.ANSWER_DIGITS}
          aria-label={t('tests.note', { number })}
          value={notes[key] ?? ''}
          onChange={(event) => change(event.target.value.replace(NOT_DIGITS, ''))}
        />
      );
  }
}

function Statements({ question, notes, onChange }) {
  const { t } = useTranslation();
  const keys = getStatementKeys(question.number);
  return question.options.map(({ letter, content }, i) => {
    const key = keys[i];
    return (
      <div key={key} className="statement-note">
        <div className="text-option">
          <span className="letter">{letter}</span>
          <Markup source={content} figures={question.figures} />
        </div>
        <div role="group" aria-label={t('tests.note', { number: key })}>
          {Object.values(STATEMENT_ANSWER).map((value) => (
            <button
              key={value}
              type="button"
              className={notes[key] === value ? 'option is-chosen' : 'option'}
              aria-pressed={notes[key] === value}
              onClick={() => onChange(key, notes[key] === value ? '' : value)}
            >
              {t(`tests.answers.${value}`)}
            </button>
          ))}
        </div>
      </div>
    );
  });
}

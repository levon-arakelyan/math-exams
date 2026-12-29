import { useTranslation } from 'react-i18next';
import { BLANK, NOT_DIGITS, QUESTION_TYPE, STATEMENT_ANSWER } from '../../config/tests.js';
import { findSection, getStatementKeys } from '../../services/test-blank.js';
import { Choices } from '../Choices.jsx';
import { Markup } from '../Markup.jsx';

const getLook = (isFinal) => (isFinal ? 'is-final' : 'is-chosen');

/**
 * Where the answer of a question can be noted in the booklet. `notes` have the same keys as the
 * marks on the blank, and `onChange(key, value)` changes one of them. An answer that is already on the
 * blank is among `answers`: it is shown instead of the note and can't be changed here.
 */
export function NoteField({ question, notes, answers, onChange }) {
  const { t } = useTranslation();
  const { number } = question;
  const key = String(number);
  const isFinal = key in answers;
  const value = answers[key] ?? notes[key] ?? '';
  const change = (next) => onChange(key, next);

  switch (findSection(number).type) {
    case QUESTION_TYPE.CHOICE:
      return (
        <Choices
          question={question}
          answer={value}
          isFinal={isFinal}
          onChange={isFinal ? undefined : change}
        />
      );
    case QUESTION_TYPE.STATEMENTS:
      return <Statements question={question} notes={notes} answers={answers} onChange={onChange} />;
    default:
      return (
        <input
          className={`input test-input ${value && getLook(isFinal)}`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={BLANK.ANSWER_DIGITS}
          aria-label={t('tests.note', { number })}
          value={value}
          disabled={isFinal}
          onChange={(event) => change(event.target.value.replace(NOT_DIGITS, ''))}
        />
      );
  }
}

function Statements({ question, notes, answers, onChange }) {
  const { t } = useTranslation();
  const keys = getStatementKeys(question.number);
  return question.options.map(({ letter, content }, i) => {
    const key = keys[i];
    const isFinal = key in answers;
    const chosen = answers[key] ?? notes[key];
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
              className={chosen === value ? `option ${getLook(isFinal)}` : 'option'}
              aria-pressed={chosen === value}
              disabled={isFinal}
              onClick={() => onChange(key, chosen === value ? '' : value)}
            >
              {t(`tests.answers.${value}`)}
            </button>
          ))}
        </div>
      </div>
    );
  });
}

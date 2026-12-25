import { useTranslation } from 'react-i18next';
import {
  CHOICE_BLOCKS,
  getChoiceX,
  MARK_ROW,
  SHEET,
  SHORT_BLOCKS,
  SHORT_ROW,
  STATEMENT_BLOCKS,
  STATEMENT_COLUMN,
} from '../../config/blank-layout.js';
import { STATUS } from '../../config/constants.js';
import { BLANK, CHOICES, STATEMENT_ANSWER } from '../../config/tests.js';
import {
  getCorrectedKeys,
  getFinalAnswers,
  getNumbers,
  getStatementKeys,
} from '../../services/test-blank.js';
import { getAnswerStatus } from '../../services/test-score.js';
import { BlankArtwork } from './BlankArtwork.jsx';
import { ConfirmBar } from './ConfirmBar.jsx';
import { Corrections } from './Corrections.jsx';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';
import { toPlace } from './toPlace.js';

const CHOICE_ROWS = CHOICES.map((value) => ({ value, label: value }));

/**
 * The answer blank of the exam, drawn as in its guide. `marks` are final, and `drafting` (from
 * useDrafts) are the ones that aren't confirmed yet. After the test there is no `drafting`, but
 * `answers` with the correct answers. The questions in `currentNumbers` are open in the booklet,
 * and `onOpen` opens another.
 */
export function AnswerBlank({ marks, drafting, answers, currentNumbers, onConfirm, onOpen }) {
  const { t } = useTranslation();
  // After the test the corrections are already applied.
  const corrected = answers ? [] : getCorrectedKeys(marks);
  const shown = answers ? getFinalAnswers(marks) : { ...drafting.drafts, ...marks };
  const statementRows = Object.values(STATEMENT_ANSWER).map((value) => ({
    value,
    label: t(`tests.answers.${value}`),
  }));

  const getMark = (key) => ({
    value: shown[key] ?? '',
    isInked: key in marks,
    isCorrected: corrected.includes(key),
    answer: answers?.[key],
    onMark: drafting && ((value) => drafting.change(key, value)),
  });

  const renderNumber = (number, x, y, look = '') => (
    <button
      type="button"
      className={`blank-number ${look} ${currentNumbers.includes(number) ? 'is-current' : ''}`}
      style={toPlace(x, y)}
      title={t('tests.openQuestion', { number })}
      aria-label={t('tests.openQuestion', { number })}
      onClick={() => onOpen(number)}
    >
      {number}
    </button>
  );

  const renderChoice = (block, number) => {
    const x = getChoiceX(block, number);
    return (
      <div key={number}>
        {renderNumber(number, x, block.numberY)}
        <MarkColumn
          name={t('tests.question', { number })}
          mark={getMark(String(number))}
          rows={CHOICE_ROWS}
          x={x}
          y={block.y}
          step={MARK_ROW.CHOICE}
        />
      </div>
    );
  };

  const renderShort = ({ from, numberX, x, y: firstY }, number) => {
    const { value, isInked, isCorrected, answer, onMark } = getMark(String(number));
    const y = firstY + (number - from) * SHORT_ROW;
    const status = answers && getAnswerStatus(shown[number], answer);
    const look = answers ? `is-${status}` : isInked ? 'is-inked' : 'is-draft';
    return (
      <div key={number}>
        {renderNumber(number, numberX, y, 'is-serif')}
        <DigitBoxes
          x={x}
          y={y}
          length={BLANK.ANSWER_DIGITS}
          value={value}
          look={isCorrected ? `${look} is-corrected` : look}
          label={t('tests.question', { number })}
          isDisabled={!onMark || isInked}
          onChange={onMark}
        />
        {answers && status !== STATUS.CORRECT && (
          <span className="blank-answer" style={toPlace(numberX, y)}>
            {answer}
          </span>
        )}
      </div>
    );
  };

  const renderStatements = ({ number, numberX, numberY, x, y }) => (
    <div key={number}>
      {renderNumber(number, numberX, numberY, 'is-big')}
      {getStatementKeys(number).map((key, i) => (
        <MarkColumn
          key={key}
          name={t('tests.question', { number: key })}
          mark={getMark(key)}
          rows={statementRows}
          x={x + i * STATEMENT_COLUMN}
          y={y}
          step={MARK_ROW.STATEMENT}
        />
      ))}
    </div>
  );

  const submit = (event) => {
    event.preventDefault();
    onConfirm();
  };

  return (
    <form className="blank" aria-label={t('tests.blank')} onSubmit={submit}>
      <div className="blank-scroll">
        <div className="blank-sheet">
          <div
            className="blank-paper"
            style={{ '--sheet-width': SHEET.WIDTH, '--sheet-height': SHEET.HEIGHT }}
          >
            <BlankArtwork />
            {CHOICE_BLOCKS.map((block) => getNumbers(block).map((number) => renderChoice(block, number)))}
            {SHORT_BLOCKS.map((block) => getNumbers(block).map((number) => renderShort(block, number)))}
            {STATEMENT_BLOCKS.map(renderStatements)}
            <Corrections
              marks={marks}
              drafting={drafting}
              choiceRows={CHOICE_ROWS}
              statementRows={statementRows}
            />
          </div>
        </div>
      </div>
      {drafting?.activeKey && <ConfirmBar marks={marks} drafting={drafting} />}
    </form>
  );
}

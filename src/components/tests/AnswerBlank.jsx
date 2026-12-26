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
import { BLANK, CHOICES, STATEMENT_ANSWER } from '../../config/tests.js';
import { getCorrections, getNumbers, getStatementKeys } from '../../services/test-blank.js';
import { BlankArtwork } from './BlankArtwork.jsx';
import { Corrections } from './Corrections.jsx';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';
import { toPlace } from './toPlace.js';

const CHOICE_ROWS = CHOICES.map((value) => ({ value, label: value }));

/**
 * The answer blank of the exam, drawn as in its guide. `marks` are final, and `drafts`
 * can still be changed with `onChange(key, mark)`. Without `onChange` nothing can be filled in.
 * `onOpen` opens a question in the booklet.
 */
export function AnswerBlank({ marks, drafts, onChange, onOpen }) {
  const { t } = useTranslation();
  const corrected = getCorrections(marks).map(([, target]) => target);
  const shown = { ...drafts, ...marks };
  const statementRows = Object.values(STATEMENT_ANSWER).map((value) => ({
    value,
    label: t(`tests.answers.${value}`),
  }));

  const getMark = (key) => ({
    value: shown[key] ?? '',
    isInked: key in marks,
    isFaded: Boolean(onChange) && corrected.includes(key),
    onMark: onChange && ((value) => onChange(key, value)),
  });

  const renderNumber = (number, x, y, look = '') => (
    <button
      type="button"
      className={`blank-number ${look}`}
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
    const { value, isInked, isFaded, onMark } = getMark(String(number));
    const y = firstY + (number - from) * SHORT_ROW;
    const look = isInked ? 'is-inked' : 'is-draft';
    return (
      <div key={number}>
        {renderNumber(number, numberX, y, 'is-serif')}
        <DigitBoxes
          x={x}
          y={y}
          length={BLANK.ANSWER_DIGITS}
          value={value}
          look={isFaded ? `${look} is-faded` : look}
          label={t('tests.question', { number })}
          isDisabled={!onMark || isInked}
          onChange={onMark}
        />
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

  return (
    <section className="blank" aria-label={t('tests.blank')}>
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
              drafts={drafts}
              choiceRows={CHOICE_ROWS}
              statementRows={statementRows}
              onChange={onChange}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

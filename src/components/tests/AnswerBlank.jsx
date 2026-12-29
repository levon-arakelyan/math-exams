import { useTranslation } from 'react-i18next';
import {
  getChoiceX,
  MARK_ROW,
  SHEET,
  SHORT_ROW,
  STATEMENT_COLUMN,
} from '../../config/blank-layout.js';
import { BLANK, CHOICES, STATEMENT_ANSWER } from '../../config/tests.js';
import { getBlankSheets } from '../../services/blank-layout.js';
import { getNumbers, getStatementKeys } from '../../services/test-blank.js';
import { BlankArtwork } from './BlankArtwork.jsx';
import { Corrections } from './Corrections.jsx';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';
import { toPlace } from './toPlace.js';

const CHOICE_ROWS = CHOICES.map((value) => ({ value, label: value }));

/**
 * The answer blank of a test (`blank` is from createBlank), drawn as in the guide of the exam. It has all
 * its sheets, or only `sheets`. `onChange(place, value)` changes its `marks` (see changeMark).
 * Without `onChange` nothing can be filled in.
 * `onOpen` opens a question in the booklet.
 */
export function AnswerBlank({
  blank,
  sheets = getBlankSheets(blank),
  marks,
  onChange,
  onOpen,
}) {
  const { t } = useTranslation();
  const statementRows = Object.values(STATEMENT_ANSWER).map((value) => ({
    value,
    label: t(`tests.answers.${value}`),
  }));

  const getMark = (key) => ({
    value: marks[key] ?? '',
    onMark: onChange && ((value) => onChange({ key }, value)),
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
    const { value, onMark } = getMark(String(number));
    const y = firstY + (number - from) * SHORT_ROW;
    return (
      <div key={number}>
        {renderNumber(number, numberX, y, 'is-serif')}
        <DigitBoxes
          x={x}
          y={y}
          length={BLANK.ANSWER_DIGITS}
          value={value}
          label={t('tests.question', { number })}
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
          {sheets.map((sheet, i) => (
            <div
              key={i}
              className="blank-paper"
              style={{ '--sheet-width': SHEET.WIDTH, '--sheet-height': sheet.height }}
            >
              <BlankArtwork sheet={sheet} />
              {sheet.choiceBlocks.map((block) =>
                getNumbers(block).map((number) => renderChoice(block, number)),
              )}
              {sheet.shortBlocks.map((block) =>
                getNumbers(block).map((number) => renderShort(block, number)),
              )}
              {sheet.statementBlocks.map(renderStatements)}
              <Corrections
                places={sheet.corrections}
                numberDigits={blank.numberDigits}
                marks={marks}
                choiceRows={CHOICE_ROWS}
                statementRows={statementRows}
                onChange={onChange}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

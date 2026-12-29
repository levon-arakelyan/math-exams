import { useTranslation } from 'react-i18next';
import { MARK_ROW } from '../../config/blank-layout.js';
import { BLANK, QUESTION_TYPE } from '../../config/tests.js';
import { getCorrection, getCorrectionParts } from '../../services/test-blank.js';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';

/**
 * The last part of the answer blank, the only place where marked answers can be changed. `places` are
 * those on this sheet by their keys, and `numberDigits` is how many boxes the number of a question has.
 */
export function Corrections({ places, numberDigits, marks, choiceRows, statementRows, onChange }) {
  const { t } = useTranslation();

  return Object.entries(places).map(([key, { targetX, targetY, x, y }]) => {
    const { type, index } = getCorrectionParts(key);
    const correction = getCorrection(marks, key);
    const getChange = (part) => onChange && ((value) => onChange({ key, part }, value));
    const name = `${t(`tests.correctionTypes.${type}`)}, ${t('tests.correction', { index })}`;
    const isStatement = type === QUESTION_TYPE.STATEMENTS;
    return (
      <div key={key}>
        <DigitBoxes
          x={targetX}
          y={targetY}
          length={isStatement ? numberDigits + 1 : numberDigits}
          framedCount={numberDigits}
          value={correction.target}
          onChange={getChange('target')}
          label={`${name}, ${t(isStatement ? 'tests.correctedStatement' : 'tests.correctedNumber')}`}
        />
        {type === QUESTION_TYPE.SHORT ? (
          <DigitBoxes
            x={x}
            y={y}
            length={BLANK.ANSWER_DIGITS}
            value={correction.value}
            onChange={getChange('value')}
            label={`${name}, ${t('tests.correctedAnswer')}`}
          />
        ) : (
          <MarkColumn
            name={name}
            mark={{ value: correction.value, onMark: getChange('value') }}
            rows={isStatement ? statementRows : choiceRows}
            x={x}
            y={y}
            step={isStatement ? MARK_ROW.STATEMENT : MARK_ROW.CORRECTED_CHOICE}
          />
        )}
      </div>
    );
  });
}

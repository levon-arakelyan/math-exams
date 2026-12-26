import { useTranslation } from 'react-i18next';
import { CORRECTION_BLOCKS, DIGIT, MARK_ROW } from '../../config/blank-layout.js';
import { BLANK, CORRECTIONS, QUESTION_TYPE } from '../../config/tests.js';
import { getCorrection, getCorrectionKeys } from '../../services/test-blank.js';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';

/**
 * The last part of the answer blank, the only place where marked answers can be changed. The number
 * of the question and the new answer are final separately.
 */
export function Corrections({ marks, drafts, choiceRows, statementRows, onChange }) {
  const { t } = useTranslation();

  const renderCorrection = (type, key, index) => {
    const { targetX, targetY, x, y } = CORRECTION_BLOCKS[key];
    const getPart = (part) => {
      const written = getCorrection(marks, key)[part];
      return {
        value: written || getCorrection(drafts ?? {}, key)[part],
        isInked: written !== '',
        change: onChange && ((value, isDone) => onChange({ key, part }, value, isDone)),
      };
    };
    const target = getPart('target');
    const answer = getPart('value');
    const getProps = ({ value, isInked, change }) => ({
      value,
      look: isInked ? 'is-inked' : 'is-draft',
      isDisabled: !change || isInked,
      onChange: change,
    });
    const name = `${t(`tests.correctionTypes.${type}`)}, ${t('tests.correction', { index })}`;
    const isStatement = type === QUESTION_TYPE.STATEMENTS;
    return (
      <div key={key}>
        <DigitBoxes
          x={targetX}
          y={targetY}
          length={BLANK.TARGET_DIGITS[type]}
          framedCount={DIGIT.FRAMED_COUNT}
          {...getProps(target)}
          label={`${name}, ${t(isStatement ? 'tests.correctedStatement' : 'tests.correctedNumber')}`}
        />
        {type === QUESTION_TYPE.SHORT ? (
          <DigitBoxes
            x={x}
            y={y}
            length={BLANK.ANSWER_DIGITS}
            {...getProps(answer)}
            label={`${name}, ${t('tests.correctedAnswer')}`}
          />
        ) : (
          <MarkColumn
            name={name}
            mark={{ value: answer.value, onMark: answer.change }}
            rows={isStatement ? statementRows : choiceRows}
            x={x}
            y={y}
            step={isStatement ? MARK_ROW.STATEMENT : MARK_ROW.CORRECTED_CHOICE}
          />
        )}
      </div>
    );
  };

  return Object.keys(CORRECTIONS).flatMap((type) =>
    getCorrectionKeys(type).map((key, i) => renderCorrection(type, key, i + 1)),
  );
}

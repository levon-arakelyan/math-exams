import { useTranslation } from 'react-i18next';
import { CORRECTION_BLOCKS, DIGIT, MARK_ROW } from '../../config/blank-layout.js';
import { BLANK, CORRECTIONS, QUESTION_TYPE } from '../../config/tests.js';
import { getCorrectionKeys } from '../../services/test-blank.js';
import { DigitBoxes } from './DigitBoxes.jsx';
import { MarkColumn } from './MarkColumn.jsx';

const EMPTY = { target: '', value: '' };

/** The last part of the answer blank, the only place where marked answers can be changed. */
export function Corrections({ marks, drafting, choiceRows, statementRows }) {
  const { t } = useTranslation();

  const renderCorrection = (type, key, index) => {
    const { targetX, targetY, x, y } = CORRECTION_BLOCKS[key];
    const isInked = key in marks;
    const correction = marks[key] ?? drafting?.drafts[key] ?? EMPTY;
    const change = drafting && ((part) => drafting.change(key, { ...correction, ...part }));
    const look = isInked ? 'is-inked' : 'is-draft';
    const name = `${t(`tests.correctionTypes.${type}`)}, ${t('tests.correction', { index })}`;
    const isStatement = type === QUESTION_TYPE.STATEMENTS;
    return (
      <div key={key}>
        <DigitBoxes
          x={targetX}
          y={targetY}
          length={BLANK.TARGET_DIGITS[type]}
          framedCount={DIGIT.FRAMED_COUNT}
          value={correction.target}
          look={look}
          label={`${name}, ${t(isStatement ? 'tests.correctedStatement' : 'tests.correctedNumber')}`}
          isDisabled={!change || isInked}
          onChange={(target) => change({ target })}
        />
        {type === QUESTION_TYPE.SHORT ? (
          <DigitBoxes
            x={x}
            y={y}
            length={BLANK.ANSWER_DIGITS}
            value={correction.value}
            look={look}
            label={`${name}, ${t('tests.correctedAnswer')}`}
            isDisabled={!change || isInked}
            onChange={(value) => change({ value })}
          />
        ) : (
          <MarkColumn
            name={name}
            mark={{
              value: correction.value,
              isInked,
              onMark: change && ((value) => change({ value })),
            }}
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

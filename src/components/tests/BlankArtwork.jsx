import { memo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ATTENTION,
  ATTENTION_TEXT,
  CHOICE_BLOCKS,
  CORRECTION_BLOCKS,
  DIGIT_LINES,
  DOTTED_LINES,
  FRAME,
  FULL_LINE_Y,
  LABEL_BAR,
  LEVEL_TITLES,
  MARK_ROW,
  NOTE_LINES,
  SAMPLE,
  SCANNER_SQUARE,
  SCANNER_SQUARES,
  SHEET,
  SIDE_LETTERS,
  SIDE_TITLES,
  STATEMENT_BLOCKS,
  STATEMENT_COLUMN,
  TITLES,
} from '../../config/blank-layout.js';
import { CHOICES, STATEMENT_ANSWER, STATEMENT_NUMBERS } from '../../config/tests.js';
import { DigitBox } from './DigitBox.jsx';

const STATEMENT_ANSWERS = Object.values(STATEMENT_ANSWER);
const CORRECTED_CHOICES = Object.entries(CORRECTION_BLOCKS).filter(([key]) =>
  key.startsWith('choice'),
);

/** A text that is as wide as on the original blank, whatever font the device has. */
const FittedText = ({ width, ...props }) => (
  <text textLength={width} lengthAdjust="spacingAndGlyphs" {...props} />
);

/** Everything that is printed on the answer blank. What can be filled in stands above it. */
export const BlankArtwork = memo(function BlankArtwork() {
  const { t } = useTranslation();
  const hatchId = useId();
  const { LEFT, TOP, RIGHT, BOTTOM } = FRAME;
  const margin = (SCANNER_SQUARE.SIZE - SCANNER_SQUARE.INNER) / 2;
  const { labelX: statementLabelX, y: statementY } = CORRECTION_BLOCKS['statements-1'];

  return (
    <svg className="blank-artwork" viewBox={`0 0 ${SHEET.WIDTH} ${SHEET.HEIGHT}`} aria-hidden="true">
      <defs>
        <pattern
          id={hatchId}
          width={SIDE_LETTERS.HATCH}
          height={SIDE_LETTERS.HATCH}
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(60)"
        >
          <rect className="hatch-ground" width={SIDE_LETTERS.HATCH} height={SIDE_LETTERS.HATCH} />
          <path className="hatch" d={`M0 0V${SIDE_LETTERS.HATCH}`} />
        </pattern>
      </defs>
      {SIDE_LETTERS.XS.flatMap((x) =>
        SIDE_LETTERS.YS.map((y) => (
          <FittedText
            key={`${x} ${y}`}
            className="side-letters"
            style={{ fill: `url(#${hatchId})` }}
            transform={`translate(${x} ${y}) rotate(-90)`}
            width={SIDE_LETTERS.WIDTH}
          >
            {SIDE_LETTERS.TEXT}
          </FittedText>
        )),
      )}
      {SCANNER_SQUARES.map(({ x, y }) => (
        <g key={`${x} ${y}`}>
          <rect className="paper" {...{ x, y }} width={SCANNER_SQUARE.SIZE} height={SCANNER_SQUARE.SIZE} />
          <rect
            className="ink"
            x={x + margin}
            y={y + margin}
            width={SCANNER_SQUARE.INNER}
            height={SCANNER_SQUARE.INNER}
          />
        </g>
      ))}

      <rect className="panel" x={LEFT} y={TOP} width={RIGHT - LEFT} height={BOTTOM - TOP} />
      <path className="frame-light" d={`M${LEFT} ${BOTTOM}H${RIGHT}V${TOP}`} />
      <path className="frame" d={`M${LEFT} ${BOTTOM}V${TOP}H${RIGHT}`} />
      <path className="frame" d={`M${LEFT} ${FULL_LINE_Y}H${RIGHT}`} />
      {DOTTED_LINES.map(([x1, y1, x2, y2]) => (
        <path key={`${x1} ${y1} ${x2}`} className="dotted" d={`M${x1} ${y1}L${x2} ${y2}`} />
      ))}

      <rect className="attention" {...ATTENTION} />
      <FittedText className="attention-text" {...ATTENTION_TEXT}>
        {t('tests.attention')}
      </FittedText>
      {t('tests.notes', { returnObjects: true }).map((line, i) => (
        <FittedText key={line} className="note" {...NOTE_LINES[i]}>
          {line}
        </FittedText>
      ))}
      <rect className="paper" {...SAMPLE.AREA} />
      {DIGIT_LINES.map((_, digit) => (
        <DigitBox key={digit} digit={digit} x={SAMPLE.X + digit * SAMPLE.STEP} y={SAMPLE.Y} />
      ))}

      {LEVEL_TITLES.map(({ text, ...place }) => (
        <FittedText key={text} className="level-title" {...place}>
          {t(`tests.${text}`)}
        </FittedText>
      ))}
      {TITLES.map(({ text, isSmall, ...place }) => (
        <FittedText
          key={`${text} ${place.y}`}
          className={isSmall ? 'title is-small' : 'title'}
          {...place}
        >
          {t(`tests.${text}`)}
        </FittedText>
      ))}
      {SIDE_TITLES.map(({ text, x, y, width }) => (
        <FittedText
          key={`${x} ${y}`}
          className="side-title"
          transform={`translate(${x} ${y}) rotate(-90)`}
          width={width}
        >
          {t(`tests.${text}`)}
        </FittedText>
      ))}

      {CHOICE_BLOCKS.flatMap(({ y, labelXs }) =>
        labelXs.map((x) => (
          <AnswerNumbers key={`${x} ${y}`} x={x} y={y} step={MARK_ROW.CHOICE} barWidth={LABEL_BAR.WIDTH} />
        )),
      )}
      {CORRECTED_CHOICES.map(
        ([key, { labelX, y }]) =>
          labelX && (
            <AnswerNumbers
              key={key}
              x={labelX}
              y={y}
              step={MARK_ROW.CORRECTED_CHOICE}
              barWidth={LABEL_BAR.CORRECTION_WIDTH}
            />
          ),
      )}
      {STATEMENT_BLOCKS.map(({ number, headerY, labelX, x, y }) => (
        <g key={number}>
          {STATEMENT_NUMBERS.map((statement, i) => (
            <text key={statement} className="number" x={x + i * STATEMENT_COLUMN} y={headerY}>
              {statement}
            </text>
          ))}
          <StatementLabels x={labelX} y={y} />
        </g>
      ))}
      <StatementLabels x={statementLabelX} y={statementY} />
    </svg>
  );
});

/** 1 to 4, with little bars between them */
const AnswerNumbers = ({ x, y, step, barWidth }) =>
  CHOICES.map((choice, i) => (
    <g key={choice} transform={`translate(${x} ${y + i * step})`}>
      <text className="answer-number">{choice}</text>
      {i > 0 && (
        <>
          <path className="bar-dark" d={`M${-barWidth / 2} ${-step / 2}h${barWidth}`} />
          <path
            className="bar-light"
            d={`M${-barWidth / 2} ${-step / 2 + LABEL_BAR.HEIGHT}h${barWidth}`}
          />
        </>
      )}
    </g>
  ));

function StatementLabels({ x, y }) {
  const { t } = useTranslation();
  return STATEMENT_ANSWERS.map((answer, i) => (
    <text key={answer} className="statement-label" x={x} y={y + i * MARK_ROW.STATEMENT}>
      {t(`tests.answers.${answer}`)}
    </text>
  ));
}

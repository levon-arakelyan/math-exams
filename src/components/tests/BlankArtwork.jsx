import { memo, useId } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ATTENTION,
  ATTENTION_TEXT,
  DIGIT_LINES,
  FRAME,
  FULL_LINE_Y,
  LABEL_BAR,
  MARK_ROW,
  NOTE_LINES,
  SAMPLE,
  SCANNER_SQUARE,
  SHEET,
  SIDE_LETTERS,
  STATEMENT_COLUMN,
} from '../../config/blank-layout.js';
import { CHOICES, QUESTION_TYPE, STATEMENT_ANSWER, STATEMENT_NUMBERS } from '../../config/tests.js';
import { getCorrectionParts } from '../../services/test-blank.js';
import { DigitBox } from './DigitBox.jsx';

const STATEMENT_ANSWERS = Object.values(STATEMENT_ANSWER);

/** A text that is as wide as on the original blank, whatever font the device has. */
const FittedText = ({ width, ...props }) => (
  <text textLength={width} lengthAdjust="spacingAndGlyphs" {...props} />
);

/**
 * Everything that is printed on a sheet of the answer blank (see REAL_SHEET). What can be filled in
 * stands above it.
 */
export const BlankArtwork = memo(function BlankArtwork({ sheet }) {
  const { t } = useTranslation();
  const hatchId = useId();
  const { LEFT, TOP, RIGHT } = FRAME;
  const bottom = sheet.height - FRAME.BOTTOM;
  const margin = (SCANNER_SQUARE.SIZE - SCANNER_SQUARE.INNER) / 2;
  // The other corrections use the names of the answers of these.
  const namedCorrections = Object.entries(sheet.corrections).filter(([, { labelX }]) => labelX);

  return (
    <svg className="blank-artwork" viewBox={`0 0 ${SHEET.WIDTH} ${sheet.height}`} aria-hidden="true">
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
        sheet.sideLetterYs.map((y) => (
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
      {sheet.squares.map(({ x, y }) => (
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

      <rect className="panel" x={LEFT} y={TOP} width={RIGHT - LEFT} height={bottom - TOP} />
      <path className="frame-light" d={`M${LEFT} ${bottom}H${RIGHT}V${TOP}`} />
      <path className="frame" d={`M${LEFT} ${bottom}V${TOP}H${RIGHT}`} />
      {sheet.lines.map(([x1, y1, x2, y2]) => (
        <path key={`${x1} ${y1} ${x2}`} className="dotted" d={`M${x1} ${y1}L${x2} ${y2}`} />
      ))}

      {sheet.hasHeader && <Header />}

      {sheet.levelTitles.map(({ text, ...place }) => (
        <FittedText key={text} className="level-title" {...place}>
          {t(`tests.${text}`)}
        </FittedText>
      ))}
      {sheet.titles.map(({ text, isSmall, ...place }) => (
        <FittedText
          key={`${text} ${place.y}`}
          className={isSmall ? 'title is-small' : 'title'}
          {...place}
        >
          {t(`tests.${text}`)}
        </FittedText>
      ))}
      {sheet.sideTitles.map(({ text, x, y, width }) => (
        <FittedText
          key={`${x} ${y}`}
          className="side-title"
          transform={`translate(${x} ${y}) rotate(-90)`}
          width={width}
        >
          {t(`tests.${text}`)}
        </FittedText>
      ))}

      {sheet.choiceBlocks.flatMap(({ y, labelXs }) =>
        labelXs.map((x) => (
          <AnswerNumbers key={`${x} ${y}`} x={x} y={y} step={MARK_ROW.CHOICE} barWidth={LABEL_BAR.WIDTH} />
        )),
      )}
      {namedCorrections.map(([key, { labelX, y }]) =>
        getCorrectionParts(key).type === QUESTION_TYPE.STATEMENTS ? (
          <StatementLabels key={key} x={labelX} y={y} />
        ) : (
          <AnswerNumbers
            key={key}
            x={labelX}
            y={y}
            step={MARK_ROW.CORRECTED_CHOICE}
            barWidth={LABEL_BAR.CORRECTION_WIDTH}
          />
        ),
      )}
      {sheet.statementBlocks.map(({ number, headerY, labelX, x, y }) => (
        <g key={number}>
          {STATEMENT_NUMBERS.map((statement, i) => (
            <text key={statement} className="number" x={x + i * STATEMENT_COLUMN} y={headerY}>
              {statement}
            </text>
          ))}
          <StatementLabels x={labelX} y={y} />
        </g>
      ))}
    </svg>
  );
});

/** The instructions, and how to write the digits */
function Header() {
  const { t } = useTranslation();
  return (
    <>
      <path className="frame" d={`M${FRAME.LEFT} ${FULL_LINE_Y}H${FRAME.RIGHT}`} />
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
    </>
  );
}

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

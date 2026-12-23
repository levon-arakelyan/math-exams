import { OPTION_LETTERS, PDF_LABELS, PDF_LAYOUT } from '../config/constants.js';
import { findDifficultyByName, findSkillByName } from '../config/taxonomy.js';
import { findOptionOf, joinWords, renderSection } from './layout.js';

export function findQuestionId(lines) {
  for (const { compact } of lines) {
    const match = compact.match(PDF_LABELS.ID_PATTERN);
    if (match) return match[1].toLowerCase();
  }
  return null;
}

/** Splits a question's lines and blocks at the printed headings and reads each part. */
export function parseQuestion(lines, blocks) {
  const findIndex = (test, from = 0) => {
    const index = lines.findIndex((line, i) => i >= from && test(line));
    return index === -1 ? null : index;
  };

  const tableHead = findIndex(
    ({ compact }) => compact.includes(PDF_LABELS.DOMAIN) && compact.includes(PDF_LABELS.DIFFICULTY),
  );
  const question = findIndex(({ compact }) => compact === PDF_LABELS.QUESTION, tableHead ?? 0);
  if (question === null) return null;

  const margin = lines[question].x;
  const atMargin = (line) => Math.abs(line.x - margin) <= PDF_LAYOUT.MARGIN_TOLERANCE;
  const findHeading = (test, from) => findIndex((line) => atMargin(line) && test(line.compact), from);

  const correct = findHeading((text) => text.startsWith(PDF_LABELS.CORRECT_ANSWER), question + 1);
  const rationale = findHeading((text) => text === PDF_LABELS.RATIONALE, (correct ?? question) + 1);
  const end = correct ?? rationale ?? lines.length;
  const answerHeading = findHeading((text) => text === PDF_LABELS.ANSWER, question + 1);
  const answer = answerHeading !== null && answerHeading < end ? answerHeading : null;

  const section = (from, to) => {
    const top = lines[from].y;
    const bottom = lines[to]?.y ?? Infinity;
    return renderSection(
      lines.slice(from + 1, to),
      blocks.filter(({ y }) => y > top && y < bottom),
    );
  };
  const columns = tableHead === null ? {} : readTable(lines.slice(tableHead, question));

  const explanation = rationale === null ? '' : section(rationale, lines.length);
  const printedAnswer =
    correct === null ? '' : readCorrectAnswer(lines.slice(correct, rationale ?? undefined));
  const correctAnswer = printedAnswer || inferAnswer(explanation, answer !== null);

  return {
    skill: findSkillByName(columns.skill ?? '')?.id ?? '',
    difficulty: findDifficultyByName(columns.difficulty ?? '')?.id ?? '',
    correctAnswer,
    isAnswerInferred: Boolean(correctAnswer) && !printedAnswer,
    question: section(question, answer ?? end),
    hasOptions: answer !== null,
    options:
      answer === null
        ? []
        : readOptions(
            lines.slice(answer + 1, end),
            blocks.filter(({ y }) => y > lines[answer].y && y < (lines[end]?.y ?? Infinity)),
            atMargin,
          ),
    explanation,
  };
}

/** Reads cells by column position, because long names wrap over several lines. */
function readTable([head, ...rows]) {
  const readColumn = (label) => {
    const start = head.words.find((word) => word.text === label)?.x;
    if (start === undefined) return '';
    const end = head.words.find((word) => word.x > start)?.x ?? Infinity;
    const isInColumn = ({ x }) =>
      x >= start - PDF_LAYOUT.COLUMN_TOLERANCE && x < end - PDF_LAYOUT.COLUMN_TOLERANCE;
    return rows
      .map((line) => joinWords(line.words.filter(isInColumn), (word) => word.text ?? ''))
      .filter(Boolean)
      .join(' ');
  };
  return { skill: readColumn(PDF_LABELS.SKILL), difficulty: readColumn(PDF_LABELS.DIFFICULTY) };
}

function readCorrectAnswer(lines) {
  return lines
    .map((line) => line.text)
    .join(' ')
    .replace(PDF_LABELS.CORRECT_ANSWER_PATTERN, '')
    .trim();
}

function inferAnswer(explanation, hasOptions) {
  if (hasOptions) return explanation.match(PDF_LABELS.CHOICE_IN_EXPLANATION)?.[1] ?? '';
  const value = explanation.match(PDF_LABELS.VALUE_IN_EXPLANATION)?.[1] ?? '';
  return value
    .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/, '$1/$2')
    .replaceAll('{,}', ',')
    .replaceAll('$', '');
}

function readOptions(lines, blocks, atMargin) {
  const options = [];
  const strays = [];
  for (const line of lines) {
    const label = `${OPTION_LETTERS[options.length]}.`;
    if (atMargin(line) && line.compact.startsWith(label)) {
      const words = removeLabel(line.words, label);
      options.push({
        letter: OPTION_LETTERS[options.length],
        y: line.y,
        lines: words.length > 0 ? [{ ...line, words, x: words[0].x }] : [],
        blocks: [],
      });
    } else if (line.compact && options.length > 0) options.at(-1).lines.push(line);
    else strays.push(line);
  }

  const toBox = ({ top, bottom }) => ({ y0: top, y1: bottom });
  for (const block of blocks) {
    findOptionOf(toBox(block), options, blocks.map(toBox))?.blocks.push(block);
  }

  // Stacked formulas can start above their letter, so they go to the nearest one.
  const distance = (option, item) =>
    option.y >= item.top && option.y <= item.bottom
      ? 0
      : Math.min(Math.abs(option.y - item.top), Math.abs(option.y - item.bottom));
  for (const item of strays) {
    const nearest = options.reduce(
      (best, option) => (!best || distance(option, item) < distance(best, item) ? option : best),
      null,
    );
    nearest?.lines.push(item);
  }
  return options
    .map(({ letter, lines: own, blocks: ownBlocks }) => ({
      letter,
      content: renderSection(own.sort((a, b) => a.y - b.y), ownBlocks),
    }))
    .filter(({ content }) => content);
}

/** The label may be one fragment ("A."), two ("D", "."), or the start of a longer one. */
function removeLabel(words, label) {
  let remaining = label;
  const result = [];
  for (const word of words) {
    if (!remaining || !word.text) {
      result.push(word);
      continue;
    }
    const used = Math.min(remaining.length, word.text.length);
    remaining = remaining.slice(used);
    const text = word.text.slice(used).trim();
    if (text) result.push({ ...word, text });
  }
  return result;
}

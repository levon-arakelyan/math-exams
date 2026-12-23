import { PDF_LABELS, PDF_LAYOUT, TEXT_CORRECTIONS } from '../config/constants.js';
import { boxHeight, centerY } from './geometry.js';
import { escapeText, formulaMarkup, underlineMarkup } from '../services/markup.js';

/**
 * Words are { x, right, y (baseline), top, bottom } plus either `text` or, for formulas, `markup`.
 * Lines are { y, x, top, bottom, words, text, compact }.
 */
export function groupIntoLines(words) {
  const groups = [];
  for (const word of [...words].sort((a, b) => a.y - b.y)) {
    const group = groups.at(-1);
    if (group && word.y - group.y <= PDF_LAYOUT.LINE_TOLERANCE) group.words.push(word);
    else groups.push({ y: word.y, words: [word] });
  }
  return groups.map(({ y, words: members }) => createLine(y, members));
}

function createLine(y, members) {
  const words = [...members].sort((a, b) => a.x - b.x);
  const text = joinWords(words.filter((word) => word.text), (word) => word.text);
  return {
    y,
    x: words[0].x,
    top: Math.min(...words.map((word) => word.top)),
    bottom: Math.max(...words.map((word) => word.bottom)),
    words,
    text,
    compact: text.replace(/\s/g, ''),
  };
}

/** Puts formulas into the text line they were printed on, or on a line of their own. */
export function addFormulasToLines(lines, formulas) {
  const members = lines.map((line) => ({ ...line, words: [...line.words] }));
  for (const formula of formulas) {
    const distance = (line) => Math.abs(line.y - formula.y);
    const closest = (candidates) =>
      candidates.reduce((best, line) => (!best || distance(line) < distance(best) ? line : best), null);
    const line =
      closest(members.filter((candidate) => distance(candidate) <= PDF_LAYOUT.LINE_TOLERANCE)) ??
      closest(members.filter(({ y }) => y >= formula.top && y <= formula.bottom + 1));
    if (line) line.words.push(formula);
    else members.push({ y: formula.y, words: [formula] });
  }
  return members.map(({ y, words }) => createLine(y, words)).sort((a, b) => a.y - b.y);
}

/** Joins fragments, adding a space only where the PDF shows a visible gap. */
export function joinWords(words, render) {
  return words.reduce((text, word, index) => {
    const gap = index === 0 ? 0 : word.x - words[index - 1].right;
    return text + (gap > PDF_LAYOUT.WORD_GAP ? ' ' : '') + render(word, index);
  }, '');
}

const VARIABLE = /^(\(?)([b-z])([,.?;:)]*)$/;

/** Older questions print variables as plain text ("p percent"); typeset those too. */
function renderWord(words, index) {
  const word = words[index];
  if (word.markup) return word.markup;
  const previous = words[index - 1];
  const next = words[index + 1];
  const isSeparate =
    (!previous || word.x - previous.right > PDF_LAYOUT.WORD_GAP) &&
    (!next || next.x - word.right > PDF_LAYOUT.WORD_GAP || /^[,.?;:)]/.test(next.text ?? ''));
  const followsNumber = previous && (previous.markup || /\d$/.test(previous.text));
  const variable = isSeparate && !followsNumber && word.text.match(VARIABLE);
  const markup = variable
    ? `${variable[1]}${formulaMarkup(variable[2])}${variable[3]}`
    : escapeText(word.text);
  if (!word.isUnderlined) return markup;
  // Keep trailing punctuation outside the underline.
  const [, core, tail] = markup.match(/^(.*?)([,.?;:]*)$/);
  return (core ? underlineMarkup(core) : '') + tail;
}

const renderLine = ({ words }) => joinWords(words, (_, index) => renderWord(words, index));

const correctSpacing = (text) =>
  TEXT_CORRECTIONS.reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text);

export const renderInline = (words) =>
  correctSpacing(groupIntoLines(words).map(renderLine).join(' '));

/**
 * Finds which option a picture belongs to. The letter is printed either beside the picture
 * or, more often, level with its bottom edge; then it is the first letter below the picture.
 */
export function findOptionOf(box, options, allBoxes) {
  const isBeside = options.some(({ y }) => allBoxes.some(({ y0, y1 }) => y > y0 && y < y1));
  const middle = centerY(box);
  if (!isBeside) return options.find(({ y }) => y >= middle) ?? options.at(-1) ?? null;
  const distance = ({ y }) => Math.max(box.y0 - y, y - box.y1, 0) || Math.abs(y - middle) / boxHeight(box);
  return options.reduce(
    (best, option) => (!best || distance(option) < distance(best) ? option : best),
    null,
  );
}

/** Turns lines and blocks (tables, pictures) into markup with paragraphs, in reading order. */
export function renderSection(lines, blocks) {
  const content = [...lines, ...blocks].sort((a, b) => a.top - b.top);
  const left = Math.min(...lines.map((line) => line.x));
  const right = Math.max(...lines.map(lineEnd));
  const isIndented = (line) => line.x - left > PDF_LAYOUT.MARGIN_TOLERANCE;
  const isCentered = (line) => line.x - left > PDF_LAYOUT.CENTERED_INDENT;
  const isDisplayed = (line, isParagraphStart) =>
    !line.compact &&
    (isIndented(line) || (isParagraphStart && right - lineEnd(line) > PDF_LAYOUT.DISPLAY_MARGIN));
  const isStatement = (line) =>
    PDF_LABELS.ROMAN_STATEMENT.test(line.text) ||
    (isIndented(line) && PDF_LABELS.NUMBERED_STATEMENT.test(line.text));
  const startsParagraph = (line, before) =>
    !continuesParagraph(before, line) ||
    isDisplayed(line, PDF_LABELS.SENTENCE_END.test(before.text)) ||
    isDisplayed(before, before.isParagraphStart) ||
    // A centered caption doesn't continue the text around it.
    (isCentered(line) && !isIndented(before)) ||
    (isCentered(before) && !isIndented(line)) ||
    (isStatement(line) &&
      (isStatement(before) || PDF_LABELS.SENTENCE_END.test(before.text)));

  const paragraphs = [];
  let previous = null;
  for (const item of content) {
    if (item.markup) {
      paragraphs.push(item.markup);
      previous = null;
      continue;
    }
    const text = renderLine(item);
    const isParagraphStart = startsParagraph(item, previous);
    if (isParagraphStart) paragraphs.push(text);
    else paragraphs[paragraphs.length - 1] += ` ${text}`;
    previous = { ...item, isParagraphStart };
  }
  return paragraphs.map(correctSpacing).join('\n\n');
}

const lineEnd = ({ words }) => words.at(-1).right;

function continuesParagraph(previous, line) {
  if (!previous || line.text.startsWith(PDF_LABELS.BULLET)) return false;
  const isSentenceOpen = !PDF_LABELS.SENTENCE_END.test(previous.text);
  if (previous.page !== line.page) return isSentenceOpen;
  // Exponents and tall formulas push lines apart in the middle of a sentence.
  if (isSentenceOpen && PDF_LABELS.LOWERCASE_START.test(line.text)) return true;
  return line.top - previous.bottom <= PDF_LAYOUT.PARAGRAPH_GAP;
}

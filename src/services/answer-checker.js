import { ANSWER_CHECK } from '../config/constants.js';

const THOUSANDS = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/;
/** "0,5" as Armenians write it. "2,520" stays a thousand, so three digits need a zero before them. */
const DECIMAL_COMMA = /^(-?)(0,\d+|\d+,(?:\d{1,2}|\d{4,}))$/;
const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/;
const FRACTION = /^(-?)([\d.]+)\/([\d.]+)$/;
/** Splits "0.5, 1/2" into two answers but keeps "2,520" whole. */
const ANSWER_SEPARATOR = /;|\bor\b|,(?!\d{3}(?!\d))/i;

const clean = (text) => text.replace(/[−–]/g, '-').replace(/[\s$%]/g, '').toLowerCase();

/** Parses "2,520", "-.5", "0,5" or "3/4". Returns null for anything that isn't a number. */
function parseNumber(text) {
  const withPoint = DECIMAL_COMMA.test(text) ? text.replace(',', '.') : text;
  const plain = THOUSANDS.test(withPoint) ? withPoint.replaceAll(',', '') : withPoint;
  const parts = plain.split('/');
  if (parts.length > 2 || !parts.every((part) => NUMBER.test(part))) return null;
  const [numerator, denominator = 1] = parts.map(Number);
  if (denominator === 0) return null;
  return {
    value: numerator / denominator,
    isFraction: parts.length === 2,
    decimals: parts.length === 1 ? (plain.split('.')[1]?.length ?? 0) : 0,
  };
}

const isClose = (a, b) => Math.abs(a - b) < ANSWER_CHECK.EPSILON;

/** Accepts 0.666 or 0.667 for 2/3, as the SAT does. */
function isRoundedFraction(typed, accepted) {
  if (!accepted.isFraction || typed.isFraction) return false;
  if (typed.decimals < ANSWER_CHECK.MIN_ROUNDED_DECIMALS) return false;
  const exactScale = accepted.value * 10 ** ANSWER_CHECK.MAX_EXACT_DECIMALS;
  if (isClose(exactScale, Math.round(exactScale))) return false;
  const scale = 10 ** typed.decimals;
  const scaled = accepted.value * scale;
  return [Math.round(scaled), Math.trunc(scaled)].some((n) => isClose(n / scale, typed.value));
}

function matches(typedText, acceptedText) {
  if (typedText === acceptedText) return true;
  // "4,125" is read as a thousand below, but it is also how Armenians write 4.125
  if (typedText.replace(',', '.') === acceptedText) return true;
  const typed = parseNumber(typedText);
  const accepted = parseNumber(acceptedText);
  if (!typed || !accepted) return false;
  return isClose(typed.value, accepted.value) || isRoundedFraction(typed, accepted);
}

const splitAnswers = (correctAnswer) =>
  correctAnswer.split(ANSWER_SEPARATOR).map(clean).filter(Boolean);

export function isAnswerCorrect(answer, correctAnswer) {
  const typed = clean(answer);
  return Boolean(typed) && splitAnswers(correctAnswer).some((accepted) => matches(typed, accepted));
}

/** LaTeX for each accepted answer, for display. The file has decimals with a point. */
export const answersToTex = (correctAnswer, decimalSeparator) =>
  splitAnswers(correctAnswer).map((answer) =>
    answer
      .replace(FRACTION, '$1\\frac{$2}{$3}')
      .replaceAll('.', decimalSeparator)
      .replaceAll(',', '{,}'),
  );

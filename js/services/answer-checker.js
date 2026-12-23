import { ANSWER_CHECK } from '../config/constants.js';

const THOUSANDS = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/;
const NUMBER = /^-?(\d+\.?\d*|\.\d+)$/;
const FRACTION = /^(-?)([\d.]+)\/([\d.]+)$/;
/** Splits "0.5, 1/2" into two answers but keeps "2,520" whole. */
const ANSWER_SEPARATOR = /;|\bor\b|,(?!\d{3}(?!\d))/i;

const clean = (text) => text.replace(/[−–]/g, '-').replace(/[\s$%]/g, '').toLowerCase();

/** Parses "2,520", "-.5" or "3/4". Returns null for anything that isn't a number. */
function parseNumber(text) {
  const plain = THOUSANDS.test(text) ? text.replaceAll(',', '') : text;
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

/** LaTeX for each accepted answer, for display. */
export const answersToTex = (correctAnswer) =>
  splitAnswers(correctAnswer).map((answer) =>
    answer.replace(FRACTION, '$1\\frac{$2}{$3}').replaceAll(',', '{,}'),
  );

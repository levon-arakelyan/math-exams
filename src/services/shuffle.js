/**
 * Where a solution names options: "Choice A", "Choices B, C, and D", "The correct answer is (B)".
 * Other letters, such as those of points and data sets, have no such words before them.
 */
const NAMED_OPTIONS =
  /\b(?:[Cc]hoices?|answer is)\s+\(?[A-Z]\b(?:(?:,\s*(?:(?:and|or)\s+)?|\s+(?:and|or)\s+)[A-Z]\b)*/g;
const LETTER = /\b[A-Z]\b/g;

/** A copy of the list in random order. Every order is equally likely (Fisher-Yates). */
export function shuffle(list) {
  const shuffled = [...list];
  for (let last = shuffled.length - 1; last > 0; last--) {
    const picked = Math.floor(Math.random() * (last + 1));
    [shuffled[last], shuffled[picked]] = [shuffled[picked], shuffled[last]];
  }
  return shuffled;
}

/**
 * The question with its options in random order. The letters stay in order, so the correct answer
 * and the solution get the new ones. Options without letters, true and false, are never shuffled.
 */
function shuffleOptions(question) {
  const { options, correctAnswer, explanation } = question;
  if (!options.length || options.some(({ letter }) => !letter)) return question;
  const newLetters = new Map();
  const shuffled = shuffle(options).map((option, i) => {
    const { letter } = options[i];
    newLetters.set(option.letter, letter);
    return { ...option, letter };
  });
  const rename = (letter) => newLetters.get(letter) ?? letter;
  return {
    ...question,
    options: shuffled,
    correctAnswer: rename(correctAnswer),
    explanation: explanation?.replace(NAMED_OPTIONS, (names) => names.replace(LETTER, rename)),
  };
}

export const shuffleAnswers = (pages) =>
  pages.map((page) => ({ ...page, questions: page.questions.map(shuffleOptions) }));

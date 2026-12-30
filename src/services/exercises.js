import { EXERCISE, STATUS } from '../config/constants.js';
import { getStatus, joinStatuses } from './progress.js';

/**
 * Some exams group questions into exercises with a shared condition. In questions.json these have
 * an `exercises` list, and each question names its exercise. This puts the exercise itself there.
 */
export function linkExercises({ questions, exercises = [] }) {
  const byId = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  return questions.map((question) =>
    question.exercise ? { ...question, exercise: byId.get(question.exercise) } : question,
  );
}

/** The numbers of an ID such as SHT-1-2-2-7, by the names of its parts. */
export function getIdParts(id) {
  const [, ...numbers] = id.split(EXERCISE.ID_SEPARATOR);
  return Object.fromEntries(EXERCISE.ID_PARTS.map((part, index) => [part, numbers[index]]));
}

/** The place in the books as it is shown: 1.1.1.7, or Հ1.1.1.7 in an old book */
export const formatPlace = (t, { book, ...place }) =>
  [t(`placeBooks.${book}`), ...Object.values(place)].join(EXERCISE.PLACE_SEPARATOR);

/** If two places in the books are the same section. */
export const isSameSection = (a, b) =>
  a.book === b.book && a.chapter === b.chapter && a.section === b.section;

/**
 * The printed books with their exercises in order:
 * [{ book, chapters: [{ chapter, sections: [{ place, name, pages }] }] }]. `place` has the numbers
 * of the book, the chapter and the section, and `pages` are from createPages.
 */
export function getBooks({ domains }, questions) {
  const skills = domains.flatMap((domain) => domain.skills);
  const sections = new Map();
  createPages(questions, questions).forEach((page) => {
    const { book, chapter, section } = getIdParts(page.id);
    const key = [book, chapter, section].join(EXERCISE.ID_SEPARATOR);
    if (!sections.has(key)) {
      const { name } = skills.find(({ id }) => id === page.questions[0].skill);
      sections.set(key, { place: { book, chapter, section }, name, pages: [] });
    }
    sections.get(key).pages.push(page);
  });
  const inOrder = [...sections.values()].toSorted((a, b) => a.place.section - b.place.section);
  return EXERCISE.BOOKS.map((book) => ({
    book,
    chapters: EXERCISE.CHAPTERS.map((chapter) => ({
      chapter,
      sections: inOrder.filter(({ place }) => place.book === book && place.chapter === chapter),
    })),
  }));
}

/**
 * What is shown at once: one question, or an exercise with all its questions, even if only some
 * of them are in `matches`. Returns { id, exercise, questions }; `exercise` is null for one question.
 */
export function createPages(matches, allQuestions) {
  const matchedExercises = new Set(matches.map(({ exercise }) => exercise).filter(Boolean));
  const siblings = new Map([...matchedExercises].map((exercise) => [exercise, []]));
  allQuestions.forEach((question) => siblings.get(question.exercise)?.push(question));

  const added = new Set();
  return matches.flatMap((question) => {
    const { exercise } = question;
    if (!exercise) return [{ id: question.id, exercise: null, questions: [question] }];
    if (added.has(exercise)) return [];
    added.add(exercise);
    return [{ id: exercise.id, exercise, questions: siblings.get(exercise) }];
  });
}

/** The page of a separate question as an exercise: its text is the condition, without the answers. */
export const toExercisePage = (page) => {
  const [{ question, figures }] = page.questions;
  return { ...page, exercise: { condition: question, figures, isQuestion: true } };
};

/**
 * The page of an exercise with only some of its questions, which keep their numbers. All of them stay
 * in `allQuestions`.
 */
export function hideQuestions(page, isShown) {
  if (page.questions.every(isShown)) return page;
  const questions = page.questions
    .map((question, i) => ({ question, numberInExercise: i + 1 }))
    .filter(({ question }) => isShown(question))
    .map(({ question, numberInExercise }) => ({ ...question, numberInExercise }));
  return { ...page, questions, allQuestions: page.questions };
}

export const showAllQuestions = ({ allQuestions, ...page }) => ({
  ...page,
  questions: allQuestions ?? page.questions,
});

export const countHidden = ({ questions, allQuestions = questions }) =>
  allQuestions.length - questions.length;

/** The number of a question in its exercise, also if some of the others are hidden. */
export const getQuestionNumber = ({ numberInExercise }, index) => numberInExercise ?? index + 1;

/** The first page is shown when the current one doesn't match the filters. */
export const findPageIndex = (pages, pageId) =>
  Math.max(0, pages.findIndex(({ id }) => id === pageId));

/** An exercise is correct when all its questions are, and unanswered until all are answered. */
export function getPageStatus({ questions }, progress) {
  const statuses = questions.map(({ id }) => getStatus(progress, id));
  return (
    [STATUS.UNANSWERED, STATUS.INCORRECT].find((status) => statuses.includes(status)) ??
    STATUS.CORRECT
  );
}

/**
 * Unlike getPageStatus, it doesn't wait until all questions are answered, and hidden questions also
 * count, except `repeated` ones, which are in another exercise of the list. See joinStatuses.
 */
export const getExerciseStatus = ({ questions, allQuestions = questions, repeated }, progress) =>
  joinStatuses(
    allQuestions
      .filter((question) => !repeated?.has(question))
      .map(({ id }) => getStatus(progress, id)),
  );

/** If all questions of the page have an answer. */
export const isPageAnswered = (page, progress) =>
  getPageStatus(page, progress) !== STATUS.UNANSWERED;

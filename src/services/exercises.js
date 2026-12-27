import { EXERCISE, STATUS } from '../config/constants.js';
import { getStatus } from './progress.js';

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

/** The sections of a chapter of a book in its order: { number, name }. */
export function getBookSections(exam, questions, { book, chapter }) {
  const skills = exam.domains.flatMap((domain) => domain.skills);
  const names = new Map();
  questions.forEach(({ exercise, skill }) => {
    const parts = getIdParts(exercise.id);
    if (parts.book !== book || parts.chapter !== chapter || names.has(parts.section)) return;
    names.set(parts.section, skills.find(({ id }) => id === skill).name);
  });
  return [...names]
    .map(([number, name]) => ({ number, name }))
    .toSorted((a, b) => a.number - b.number);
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

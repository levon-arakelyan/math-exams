import { EXERCISE } from '../config/constants.js';
import { createPages, getIdParts, hideQuestions } from './exercises.js';

/** The `book` of the merged one, as in filters that allow all books */
export const ALL_BOOKS = '';

/** Spaces, the signs in lists and points, and the last sign of a sentence can differ in the books. */
const simplify = (text) =>
  text
    .replace(/\\[ ,;]|[\s$]/g, '')
    .replaceAll(';', ',')
    .replace(/[։:.,․]+$/, '');

const hasPictures = ({ figures }) => Object.keys(figures ?? {}).length > 0;

/**
 * The same for questions with the same condition and options, in the same order: an answer is saved as
 * the number of the option. Each book has its own copy of a picture, so with pictures the answers must
 * be the same too.
 */
const getContent = (question) =>
  JSON.stringify([
    simplify(question.exercise.condition),
    simplify(question.question),
    question.options.map(({ content }) => simplify(content)),
    [question, question.exercise].some(hasPictures) && question.correctAnswer,
  ]);

/** If the question is in the section of all books. They have other numbers there, so names decide. */
export const isInMerged = ({ place, skill }, question) =>
  getIdParts(question.id).chapter === place.chapter && question.skill === skill;

/**
 * All books as one, in the form of getBooks. Its chapters have the sections of all books, joined by
 * their names, and each question is once in a section: where it is first. `questions` are these, in the
 * order of the sections. A page has only its own ones of them, like in hideQuestions. `copies` has the
 * IDs of all copies of a question, in the order of the books, by the ID of each.
 */
export function mergeBooks(books, questions) {
  const pages = new Map(createPages(questions, questions).map((page) => [page.id, page]));
  const unique = [];
  const copies = new Map();
  const mergeChapter = (chapter) => {
    const bySkill = new Map();
    books
      .flatMap(({ chapters }) => chapters.find((item) => item.chapter === chapter).sections)
      .forEach((section) => {
        const { skill } = section.pages[0].questions[0];
        bySkill.set(skill, [...(bySkill.get(skill) ?? []), section]);
      });
    // Books without some of the sections have smaller numbers for the next ones.
    const getLastNumber = ([, sections]) => Math.max(...sections.map(({ place }) => place.section));
    const sections = [...bySkill]
      .toSorted((a, b) => getLastNumber(a) - getLastNumber(b))
      .map(([skill, parts], i) => {
        const groups = new Map();
        parts
          .flatMap((section) => section.pages.flatMap((page) => page.questions))
          .forEach((question) => {
            const content = getContent(question);
            groups.set(content, [...(groups.get(content) ?? []), question]);
          });
        const found = [...groups.values()].map(([first, ...others]) => {
          const ids = [first, ...others].map(({ id }) => id);
          if (others.length > 0) ids.forEach((id) => copies.set(id, ids));
          return first;
        });
        unique.push(...found);
        const isFound = new Set(found);
        return {
          place: { book: ALL_BOOKS, chapter, section: String(i + 1) },
          name: parts[0].name,
          skill,
          pages: [...new Set(found.map(({ exercise }) => exercise.id))].map((id) =>
            hideQuestions(pages.get(id), (question) => isFound.has(question)),
          ),
        };
      });
    return { chapter, sections };
  };
  return {
    book: ALL_BOOKS,
    chapters: EXERCISE.CHAPTERS.map(mergeChapter),
    questions: unique,
    copies,
  };
}

/** The answers, where a question without one has that of its first answered copy */
export function shareAnswers(progress, copies) {
  const shared = { ...progress };
  copies.forEach((ids, id) => {
    const answered = ids.find((copy) => progress[copy]);
    if (!progress[id] && answered) shared[id] = progress[answered];
  });
  return shared;
}

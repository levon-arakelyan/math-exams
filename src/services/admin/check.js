import katex from 'katex';
import { LESSON_PARTS, PROBLEM } from '../../config/admin.js';
import { BLOCK, PART, parseMarkup } from '../markup.js';
import { getExamLanguages } from './documents.js';
import { getExamsOfTopic, getQuestionTopics } from './edits.js';

const isEmpty = (text) => !text?.trim();

/** All texts of a lesson, whatever exam they are for. */
const getTexts = ({ idea, rules, types = [], examples = [], mistakes }) => [
  idea,
  ...rules.flatMap(({ title, text }) => [title, text]),
  ...types.flatMap(({ title, text, steps, examples: own }) => [
    title,
    text,
    ...steps,
    ...own.flatMap(({ question, solution }) => [question, solution]),
  ]),
  ...examples.flatMap(({ question, solution }) => [question, solution]),
  ...mistakes.map(({ text }) => text),
];

/** `text` of a type is optional; everything else in a part must be written. */
const isExampleReady = ({ question, solution }) => !isEmpty(question) && !isEmpty(solution);
const hasEmptyParts = ({ rules, types = [], examples = [], mistakes }) =>
  !(
    rules.every(({ title, text }) => !isEmpty(title) && !isEmpty(text)) &&
    mistakes.every(({ text }) => !isEmpty(text)) &&
    examples.every(isExampleReady) &&
    types.every(
      ({ title, steps, examples: own }) =>
        !isEmpty(title) && steps.length > 0 && !steps.some(isEmpty) && own.length > 0 && own.every(isExampleReady),
    )
  );

/** The first mistake in a text: { kind, detail }, or null. */
function findMistake(source, figures) {
  const text = source.replace(/\\[\s\S]/g, '');
  if ((text.split('$').length - 1) % 2 === 1) return { kind: PROBLEM.DOLLAR, detail: source };
  for (const block of parseMarkup(source)) {
    const cells = block.type === BLOCK.TABLE ? block.rows.flat() : [block];
    for (const { type, value } of cells.flatMap(({ parts }) => parts)) {
      if (type === PART.PICTURE && !figures[value]) return { kind: PROBLEM.PICTURE, detail: value };
      if (type !== PART.FORMULA) continue;
      try {
        katex.renderToString(value, { throwOnError: true, strict: false });
      } catch {
        return { kind: PROBLEM.FORMULA, detail: value };
      }
    }
  }
  return null;
}

/** What is missing or wrong in a lesson, as a list of { kind, detail }. */
export function checkLesson(lesson) {
  if (!lesson) return [{ kind: PROBLEM.LESSON }];
  const { idea, rules, types, examples, figures = {} } = lesson;
  return [
    isEmpty(idea) && { kind: PROBLEM.IDEA },
    rules.length === 0 && { kind: PROBLEM.NO_RULES },
    (types ?? examples ?? []).length === 0 && { kind: PROBLEM.NO_EXAMPLES },
    hasEmptyParts(lesson) && { kind: PROBLEM.EMPTY_PART },
    ...getTexts(lesson)
      .filter(Boolean)
      .map((text) => findMistake(text, figures)),
  ].filter(Boolean);
}

/**
 * Parts of which the lesson has more in one language than in another: { part, counts }. It is only
 * a hint, because the versions may differ on purpose. Missing lessons are found by checkLesson().
 */
export function findDifferences(lessons, id, languages) {
  if (languages.some((language) => !lessons[language][id])) return [];
  return LESSON_PARTS.map((part) => ({
    part,
    counts: languages.map((language) => ({
      language,
      count: lessons[language][id][part]?.length ?? 0,
    })),
  })).filter(({ counts }) => counts.some(({ count }) => count !== counts[0].count));
}

const checkTopic = ({ structure, lessons }, id, language) => {
  const { name, summary } = structure.topics[id]?.texts?.[language] ?? {};
  return [
    isEmpty(name) && { kind: PROBLEM.NAME },
    isEmpty(summary) && { kind: PROBLEM.SUMMARY },
    ...checkLesson(lessons[language][id]),
  ].filter(Boolean);
};

/**
 * What must be fixed before publishing `documents`. Only what differs from `base` is checked in
 * detail. A problem is { kind, detail, examId, topicId, category, language, question }.
 */
export function findProblems(base, documents, questions) {
  const { structure, lessons, tags } = documents;
  const problems = [];
  for (const [examId, groups] of Object.entries(structure.exams)) {
    const languages = getExamLanguages(examId);
    for (const { category, topics } of groups) {
      if (topics.length === 0) problems.push({ kind: PROBLEM.EMPTY_CATEGORY, examId, category });
      if (languages.some((language) => isEmpty(structure.categories[category]?.[language]))) {
        problems.push({ kind: PROBLEM.CATEGORY_NAME, examId, category });
      }
    }
  }
  const needed = new Set();
  for (const [examId, groups] of Object.entries(structure.exams)) {
    for (const topicId of groups.flatMap(({ topics }) => topics)) {
      for (const language of getExamLanguages(examId)) {
        const place = `${topicId}/${language}`;
        const isSame =
          lessons[language][topicId] &&
          base.lessons[language][topicId] === lessons[language][topicId] &&
          base.structure.topics[topicId] === structure.topics[topicId];
        if (isSame || needed.has(place)) continue;
        needed.add(place);
        for (const problem of checkTopic(documents, topicId, language)) {
          problems.push({ ...problem, examId, topicId, language });
        }
      }
    }
  }
  if (base.structure === structure && base.tags === tags) return problems;
  const shown = Object.fromEntries(
    Object.entries(structure.exams).map(([examId, groups]) => [
      examId,
      new Set(groups.flatMap(({ topics }) => topics)),
    ]),
  );
  for (const question of questions) {
    const topics = getQuestionTopics(documents, question);
    if (topics.some((id) => shown[question.examId].has(id))) continue;
    // Questions that had no topic before are not a mistake of this admin.
    if (getQuestionTopics(base, question).every((id) => !getExamsOfTopic(base, id).includes(question.examId))) continue;
    problems.push({ kind: PROBLEM.QUESTION, examId: question.examId, question: question.id });
  }
  return problems;
}

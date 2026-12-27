import { ALL_EXAMS } from '../../config/all-exams.js';
import { ATESTAVORUM_ID, ATESTAVORUM_TESTS } from '../../config/atestavorum.js';
import { BANK, LANGUAGE } from '../../config/constants.js';
import { EXAMS } from '../../config/exams.js';
import { linkExercises } from '../exercises.js';
import { isEqual } from './merge.js';

/**
 * What admins edit, taken from the files of the bank:
 *   structure: as in services/topic-structure.js
 *   lessons:   { [language]: { [topic]: lesson } }
 *   tags:      { [question]: the `topics` list of the question, or null }
 */
const BANK_FILES = EXAMS.map(({ id, dataDir }) => ({ examId: id, file: `${dataDir}/${BANK.QUESTIONS_FILE}` }));
const TEST_FILES = ATESTAVORUM_TESTS.map(({ id, file }) => ({ examId: ATESTAVORUM_ID, testId: id, file }));
const QUESTION_FILES = [...BANK_FILES, ...TEST_FILES];
const LESSON_FILES = Object.entries(BANK.TOPICS_FILES);

export const ALL_FILES = [
  BANK.STRUCTURE_FILE,
  ...LESSON_FILES.map(([, file]) => file),
  ...QUESTION_FILES.map(({ file }) => file),
];

/** The key of a question in `tags`. */
const toKey = ({ examId, testId }, question) => `${examId}/${testId ? `${testId}-${question.number}` : question.id}`;
const listQuestions = (content) => content.questions ?? content.pages.flatMap(({ questions }) => questions);

/** `files` holds the content of all files by their path. */
export const readDocuments = (files) => ({
  structure: files[BANK.STRUCTURE_FILE],
  lessons: Object.fromEntries(LESSON_FILES.map(([language, file]) => [language, files[file].lessons])),
  tags: Object.fromEntries(
    QUESTION_FILES.flatMap((source) =>
      listQuestions(files[source.file]).map((question) => [toKey(source, question), question.topics ?? null]),
    ),
  ),
});

/** Questions as the admin page shows them. Their topics are in `tags`, under `key`. */
export const readQuestions = (files) =>
  QUESTION_FILES.flatMap((source) => {
    const { file, examId, testId } = source;
    if (testId) {
      return files[file].pages.flatMap(({ condition, figures, questions }) =>
        questions.map((question) => ({
          key: toKey(source, question),
          examId,
          id: `${testId}-${question.number}`,
          condition,
          figures: figures ?? {},
          question: question.question,
        })),
      );
    }
    return linkExercises(files[file]).map(({ id, skill, question, figures, exercise }) => ({
      key: toKey(source, { id }),
      examId,
      id,
      skill,
      condition: exercise?.condition,
      conditionFigures: exercise?.figures,
      figures: figures ?? {},
      question,
    }));
  });

/** The files that must change so that they hold `documents`, by path. */
export function writeDocuments(files, documents) {
  const before = readDocuments(files);
  const changed = {};
  if (!isEqual(before.structure, documents.structure)) changed[BANK.STRUCTURE_FILE] = documents.structure;
  for (const [language, file] of LESSON_FILES) {
    if (isEqual(before.lessons[language], documents.lessons[language])) continue;
    changed[file] = { ...files[file], lessons: documents.lessons[language] };
  }
  for (const source of QUESTION_FILES) {
    const content = files[source.file];
    let isChanged = false;
    const tag = (question) => {
      const topics = documents.tags[toKey(source, question)];
      if (!topics || isEqual(topics, question.topics)) return question;
      isChanged = true;
      return { ...question, topics };
    };
    const tagged = content.questions
      ? { ...content, questions: content.questions.map(tag) }
      : { ...content, pages: content.pages.map((page) => ({ ...page, questions: page.questions.map(tag) })) };
    if (isChanged) changed[source.file] = tagged;
  }
  return changed;
}

/** The paths of all pictures in lessons. */
export const listPictures = ({ lessons }) =>
  new Set(
    Object.values(lessons).flatMap((byTopic) =>
      Object.values(byTopic).flatMap(({ figures = {} }) => Object.values(figures).map(({ src }) => src)),
    ),
  );

/** The languages in which the topics of an exam must be written. */
export const getExamLanguages = (examId) => {
  const { hasLanguageChoice, language } = ALL_EXAMS.find(({ id }) => id === examId);
  return hasLanguageChoice ? Object.values(LANGUAGE) : [language];
};

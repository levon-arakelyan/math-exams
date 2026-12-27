import { getGroups } from '../services/topic-structure.js';
import { ATESTAVORUM, ATESTAVORUM_ID, ATESTAVORUM_TESTS } from './atestavorum.js';
import { LANGUAGE, TOPIC_SORT } from './constants.js';
import { EXAMS, MIASNAKAN_ID } from './exams.js';
import { ROUTES } from './routes.js';
import { TESTS } from './tests.js';

/** The parts that an exam can have. */
export const SECTION = { QUESTIONS: 'questions', TESTS: 'tests', TOPICS: 'topics' };

export const SECTION_ROUTES = {
  [SECTION.QUESTIONS]: ROUTES.QUESTIONS,
  [SECTION.TESTS]: ROUTES.TESTS,
  [SECTION.TOPICS]: ROUTES.TOPICS,
};

/** By the ID of the exam. The others have no tests. */
const TESTS_OF_EXAMS = { [MIASNAKAN_ID]: TESTS, [ATESTAVORUM_ID]: ATESTAVORUM_TESTS };

/** By the ID of the exam. The topics of the others are sorted by name. */
const TOPIC_SORT_OF_EXAMS = {
  [MIASNAKAN_ID]: TOPIC_SORT.LEARNING_ORDER,
  [ATESTAVORUM_ID]: TOPIC_SORT.LEARNING_ORDER,
};

const addParts = ({ id, name, language, dataDir }, hasQuestionBank) => {
  const tests = TESTS_OF_EXAMS[id] ?? [];
  return {
    id,
    name,
    language,
    /** Only the topics of exams in English can also be read in Armenian. */
    hasLanguageChoice: language !== LANGUAGE.ARMENIAN,
    dataDir,
    tests,
    get groups() {
      return getGroups(id);
    },
    topicSort: id in TOPIC_SORT_OF_EXAMS ? TOPIC_SORT_OF_EXAMS[id] : TOPIC_SORT.BY_NAME,
    sections: [
      hasQuestionBank && SECTION.QUESTIONS,
      tests.length > 0 && SECTION.TESTS,
      SECTION.TOPICS,
    ].filter(Boolean),
  };
};

/**
 * The exams of the menu, in its order: those with a question bank, and Ատեստավորում. `sections`
 * are the parts of the exam, and `groups` its topics. `id` is also the address (/sat), and the
 * mark in the `exams` lists of the lessons.
 */
export const ALL_EXAMS = [
  ...EXAMS.map((exam) => addParts(exam, true)),
  addParts(
    {
      id: ATESTAVORUM_ID,
      name: ATESTAVORUM.NAME,
      language: ATESTAVORUM.LANGUAGE,
      dataDir: ATESTAVORUM.DATA_DIR,
    },
    false,
  ),
];

export const findAnyExam = (id) => ALL_EXAMS.find((exam) => exam.id === id) ?? null;

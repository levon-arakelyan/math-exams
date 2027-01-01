import { getGroups } from '../services/topic-structure.js';
import {
  ATESTAVORUM,
  ATESTAVORUM_ID,
  ATESTAVORUM_TESTS,
  IS_ATESTAVORUM_ON,
} from './atestavorum.js';
import { LANGUAGE } from './constants.js';
import { hasExamTests } from './exam-tests.js';
import { EXAMS, MIASNAKAN_ID } from './exams.js';
import { ROUTES } from './routes.js';
import { FILE_TESTS } from './tests.js';

/** The parts that an exam can have. */
export const SECTION = { QUESTIONS: 'questions', TESTS: 'tests', TOPICS: 'topics' };

export const SECTION_ROUTES = {
  [SECTION.QUESTIONS]: ROUTES.QUESTIONS,
  [SECTION.TESTS]: ROUTES.TESTS,
  [SECTION.TOPICS]: ROUTES.TOPICS,
};

/** The tests that have files, by the ID of the exam. SAT and ACT have only tests made from the question bank. */
const TESTS_OF_EXAMS = { [MIASNAKAN_ID]: FILE_TESTS, [ATESTAVORUM_ID]: ATESTAVORUM_TESTS };

const addParts = ({ id, name, printTitle, language, dataDir }) => {
  const tests = TESTS_OF_EXAMS[id] ?? [];
  return {
    id,
    name,
    printTitle,
    language,
    /** Only the topics of exams in English can also be read in Armenian. */
    hasLanguageChoice: language !== LANGUAGE.ARMENIAN,
    dataDir,
    tests,
    get groups() {
      return getGroups(id);
    },
    sections: [
      SECTION.QUESTIONS,
      ...(tests.length > 0 || hasExamTests(id) ? [SECTION.TESTS] : []),
      SECTION.TOPICS,
    ],
  };
};

/**
 * The exams of the menu, in its order: those of EXAMS, and Ատեստավորում, whose questions have only
 * topics. `sections` are the parts of the exam, and `groups` its topics. `id` is also the address
 * (/sat), and the mark in the `exams` lists of the lessons.
 */
export const ALL_EXAMS = [
  ...EXAMS.map(addParts),
  ...(IS_ATESTAVORUM_ON
    ? [
        addParts({
          id: ATESTAVORUM_ID,
          name: ATESTAVORUM.NAME,
          printTitle: ATESTAVORUM.PRINT_TITLE,
          language: ATESTAVORUM.LANGUAGE,
          dataDir: ATESTAVORUM.DATA_DIR,
        }),
      ]
    : []),
];

export const findAnyExam = (id) => ALL_EXAMS.find((exam) => exam.id === id) ?? null;

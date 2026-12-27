import { LANGUAGE } from './constants.js';
import { ACT_DOMAINS, MIASNAKAN_DOMAINS, SAT_DOMAINS } from './taxonomy.js';

export const MIASNAKAN_ID = 'miasnakan';

/**
 * The exams with a question bank, in menu order. `id` is also the address (/act), `dataDir` holds the
 * exam's questions.json, `printTitle` is the heading and file name of its PDF, and `language` is
 * the language of its page. Questions are never translated. With `hasExercises`,
 * questions are grouped into exercises: these are counted instead of questions and found by the
 * parts of their ID, and their difficulty is not shown.
 */
export const EXAMS = [
  {
    id: 'sat',
    name: 'SAT',
    dataDir: 'data/sat',
    domains: SAT_DOMAINS,
    printTitle: 'SAT Math',
    language: LANGUAGE.ENGLISH,
    hasExercises: false,
  },
  {
    id: 'act',
    name: 'ACT',
    dataDir: 'data/act',
    domains: ACT_DOMAINS,
    printTitle: 'ACT Math',
    language: LANGUAGE.ENGLISH,
    hasExercises: false,
  },
  {
    id: MIASNAKAN_ID,
    name: 'Միասնական',
    dataDir: 'data/miasnakan',
    domains: MIASNAKAN_DOMAINS,
    printTitle: 'Միասնական քննություն',
    language: LANGUAGE.ARMENIAN,
    hasExercises: true,
  },
];

export const DEFAULT_EXAM = EXAMS[0];

export const findExam = (id) => EXAMS.find((exam) => exam.id === id) ?? null;

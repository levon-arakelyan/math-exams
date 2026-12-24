import { LANGUAGE } from './constants.js';
import { ACT_DOMAINS, MIASNAKAN_DOMAINS, SAT_DOMAINS } from './taxonomy.js';

/**
 * The sections of the app, in menu order. `id` is also the address (#act), `dataDir` holds the
 * exam's questions.json, `printTitle` is the heading and file name of its PDF, and `language` is
 * the language of its page. Questions are never translated.
 */
export const EXAMS = [
  {
    id: 'sat',
    name: 'SAT',
    dataDir: 'data/sat',
    domains: SAT_DOMAINS,
    printTitle: 'SAT Math',
    language: LANGUAGE.ENGLISH,
  },
  {
    id: 'act',
    name: 'ACT',
    dataDir: 'data/act',
    domains: ACT_DOMAINS,
    printTitle: 'ACT Math',
    language: LANGUAGE.ENGLISH,
  },
  {
    id: 'miasnakan',
    name: 'Միասնական',
    dataDir: 'data/miasnakan',
    domains: MIASNAKAN_DOMAINS,
    printTitle: 'Միասնական քննություն',
    language: LANGUAGE.ARMENIAN,
  },
];

export const DEFAULT_EXAM = EXAMS[0];

export const findExam = (id) => EXAMS.find((exam) => exam.id === id) ?? DEFAULT_EXAM;

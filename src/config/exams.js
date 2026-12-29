import { LANGUAGE } from './constants.js';
import { ACT_DOMAINS, MIASNAKAN_DOMAINS, SAT_DOMAINS } from './taxonomy.js';

export const MIASNAKAN_ID = 'miasnakan';

/**
 * The exams with a question bank, in menu order. `id` is also the address (/act), `dataDir` holds the
 * exam's questions.json, `printTitle` is the heading and file name of its PDF, and `language` is
 * the language of its page. Questions are never translated. In an exam
 * with a `startPlace`, questions are grouped into exercises of printed books. Its page is
 * ShtemaranPage, which opens this place of the books first.
 */
export const EXAMS = [
  {
    id: 'sat',
    name: 'SAT Exam',
    dataDir: 'data/sat/questions',
    domains: SAT_DOMAINS,
    printTitle: 'SAT Math',
    language: LANGUAGE.ENGLISH,
  },
  {
    id: 'act',
    name: 'ACT Exam',
    dataDir: 'data/act/questions',
    domains: ACT_DOMAINS,
    printTitle: 'ACT Math',
    language: LANGUAGE.ENGLISH,
  },
  {
    id: MIASNAKAN_ID,
    name: 'Միասնական քննություն',
    dataDir: 'data/miasnakan/questions',
    domains: MIASNAKAN_DOMAINS,
    printTitle: 'Միասնական քննություն',
    language: LANGUAGE.ARMENIAN,
    startPlace: { book: '1', chapter: '1', section: '1' },
  },
];

export const DEFAULT_EXAM = EXAMS[0];

export const findExam = (id) => EXAMS.find((exam) => exam.id === id) ?? null;

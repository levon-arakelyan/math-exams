import { ACT_DOMAINS, MIASNAKAN_DOMAINS, SAT_DOMAINS } from './taxonomy.js';

/**
 * The sections of the app, in menu order. `id` is also the address (#act), `dataDir` holds the
 * exam's questions.json, and `printTitle` is the heading and file name of its PDF.
 */
export const EXAMS = [
  { id: 'sat', name: 'SAT', dataDir: 'data/sat', domains: SAT_DOMAINS, printTitle: 'SAT Math' },
  { id: 'act', name: 'ACT', dataDir: 'data/act', domains: ACT_DOMAINS, printTitle: 'ACT Math' },
  {
    id: 'miasnakan',
    name: 'Միասնական',
    dataDir: 'data/miasnakan',
    domains: MIASNAKAN_DOMAINS,
    printTitle: 'Միասնական քննություն',
  },
];

export const DEFAULT_EXAM = EXAMS[0];

export const findExam = (id) => EXAMS.find((exam) => exam.id === id) ?? DEFAULT_EXAM;

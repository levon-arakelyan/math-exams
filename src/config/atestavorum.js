import { LANGUAGE } from './constants.js';

const TESTS_DIR = 'data/atestavorum';
const YEARS = [2026, 2025, 2024, 2023, 2022];

/** Tests for the qualification of teachers, the newest first. `id` is also the address. */
export const ATESTAVORUM_TESTS = YEARS.map((year) => ({
  id: String(year),
  year,
  file: `${TESTS_DIR}/${year}.json`,
}));

export const findAtestavorumTest = (id) => ATESTAVORUM_TESTS.find((test) => test.id === id) ?? null;

/** An attempt is saved under this name, so it is never mixed up with an exam of the same year. */
export const getSessionId = (testId) => `atestavorum-${testId}`;

/** Their time and tools are the same as in the real exams (TEST_TIME and TEST_TOOLS in tests.js). */
export const ATESTAVORUM = {
  LANGUAGE: LANGUAGE.ARMENIAN,
  QUESTIONS: 60,
  MAX_TYPED_LENGTH: 10,
  PERCENT: 100,
};

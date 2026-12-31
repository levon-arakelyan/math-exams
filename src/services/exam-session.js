import { STATUS } from '../config/constants.js';
import { EXAM_TESTS } from '../config/exam-tests.js';
import { SCORE, TEST_TIME } from '../config/tests.js';
import { isAnswerCorrect } from './answer-checker.js';

/**
 * An attempt at a test of SAT or ACT, as useTestSession() saves it:
 * - `modules` are those that were started: { startedAt, finishedAt }. The next one starts when the user
 *   presses its button.
 * - `isEasier` tells if the last module is the easier one. It is null until that is known, and in tests that
 *   don't adapt.
 * - `answers`, `marked` (to look at again) and `crossed` (options that the user ruled out) have the IDs
 *   of the questions.
 */
export const createExamSession = (now = Date.now()) => ({
  startedAt: now,
  finishedAt: null,
  modules: [{ startedAt: now, finishedAt: null }],
  isEasier: null,
  answers: {},
  marked: [],
  crossed: {},
});

/** The modules of a test (from buildExamTest) as this attempt has them: [{ minutes, questions }] */
export const getSessionModules = ({ modules, easier }, { isEasier }) =>
  isEasier ? [...modules.slice(0, -1), { ...modules.at(-1), questions: easier }] : modules;

export const getExamStatus = ({ id, correctAnswer }, { answers }) => {
  if (!(id in answers)) return STATUS.UNANSWERED;
  return isAnswerCorrect(answers[id], correctAnswer) ? STATUS.CORRECT : STATUS.INCORRECT;
};

const countCorrect = (questions, session) =>
  questions.filter((question) => getExamStatus(question, session) === STATUS.CORRECT).length;

/** When the time of the module that was started last is over */
const getModuleEnd = (test, { modules }) =>
  modules.at(-1).startedAt + test.modules[modules.length - 1].minutes * TEST_TIME.MINUTE;

/** The attempt after its open module is handed in, or the whole test with the last one */
export function finishModule(examId, test, session, now = Date.now()) {
  const finishedAt = Math.min(now, getModuleEnd(test, session));
  const modules = session.modules.with(-1, { ...session.modules.at(-1), finishedAt });
  if (modules.length === test.modules.length) return { ...session, modules, finishedAt };
  const isEasier = test.easier
    ? countCorrect(test.modules[0].questions, session) < EXAM_TESTS[examId].harderFrom
    : null;
  return { ...session, modules, isEasier };
}

export const startNextModule = (session, now = Date.now()) => ({
  ...session,
  modules: [...session.modules, { startedAt: now, finishedAt: null }],
});

/** If a module is over and the next one isn't started yet */
export const isBetweenModules = ({ finishedAt, modules }) =>
  !finishedAt && Boolean(modules.at(-1).finishedAt);

/** The attempt as it is now: the time of its module can have run out while the page was closed. */
export const settleSession = (examId, test, session, now = Date.now()) =>
  !session.finishedAt && !isBetweenModules(session) && now >= getModuleEnd(test, session)
    ? finishModule(examId, test, session, now)
    : session;

/** The changed attempt. An empty answer is removed, and a chosen option is no longer crossed out. */
export function changeExamAnswer(session, id, answer) {
  const { [id]: _previous, ...others } = session.answers;
  const text = answer.trim();
  return {
    ...session,
    answers: text === '' ? others : { ...others, [id]: text },
    crossed: {
      ...session.crossed,
      [id]: (session.crossed[id] ?? []).filter((letter) => letter !== text),
    },
  };
}

const toggle = (list, value) =>
  list.includes(value) ? list.filter((one) => one !== value) : [...list, value];

export const toggleMarked = (session, id) => ({ ...session, marked: toggle(session.marked, id) });

/** Crosses out an option, or takes that back. It can't stay the answer. */
export function toggleCrossed(session, id, letter) {
  const crossed = { ...session.crossed, [id]: toggle(session.crossed[id] ?? [], letter) };
  const { [id]: answer, ...others } = session.answers;
  return { ...session, crossed, answers: answer === letter ? others : session.answers };
}

/**
 * The result: { points, max, percent, spent, minutes, domains, modules }. `domains` and `modules` have
 * their own points: [{ id, points, max }], and a module also its questions.
 */
export function scoreExamTest(exam, test, session) {
  const score = (questions) => ({
    points: countCorrect(questions, session) * SCORE.RIGHT,
    max: questions.length * SCORE.RIGHT,
  });
  const modules = getSessionModules(test, session);
  const all = modules.flatMap(({ questions }) => questions);
  const total = score(all);
  const spent = session.modules.map(({ startedAt, finishedAt }) => finishedAt - startedAt);
  return {
    ...total,
    percent: Math.round((total.points / total.max) * SCORE.PERCENT),
    spent: spent.reduce((sum, time) => sum + time, 0),
    minutes: modules.reduce((sum, { minutes }) => sum + minutes, 0),
    domains: exam.domains
      .map(({ id, name, skills }) => {
        const ids = skills.map((skill) => skill.id);
        return { id, name, ...score(all.filter(({ skill }) => ids.includes(skill))) };
      })
      .filter(({ max }) => max > 0),
    modules: modules.map(({ questions }, index) => ({ id: index, questions, ...score(questions) })),
  };
}

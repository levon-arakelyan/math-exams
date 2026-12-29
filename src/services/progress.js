import { EXERCISE_STATUS, STATUS } from '../config/constants.js';

/** `progress` holds your answers by question ID: { answer, isCorrect }. */
export function getStatus(progress, questionId) {
  const attempt = progress[questionId];
  if (!attempt) return STATUS.UNANSWERED;
  return attempt.isCorrect ? STATUS.CORRECT : STATUS.INCORRECT;
}

/**
 * The status of several questions together: incorrect with at least one wrong answer, correct when
 * all are right, and partial when some are right and the others have no answer yet.
 */
export function joinStatuses(statuses) {
  if (statuses.includes(STATUS.INCORRECT)) return STATUS.INCORRECT;
  const [first, ...others] = new Set(statuses);
  return others.length > 0 ? EXERCISE_STATUS.PARTIAL : first;
}

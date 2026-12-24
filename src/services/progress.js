import { STATUS } from '../config/constants.js';

/** `progress` holds your answers by question ID: { answer, isCorrect }. */
export function getStatus(progress, questionId) {
  const attempt = progress[questionId];
  if (!attempt) return STATUS.UNANSWERED;
  return attempt.isCorrect ? STATUS.CORRECT : STATUS.INCORRECT;
}

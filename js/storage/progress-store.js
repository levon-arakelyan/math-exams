import { BROWSER_DB, STATUS } from '../config/constants.js';
import { getValue, setValue } from './browser-db.js';

/** Your answers by question ID: { answer, isCorrect }. */
let progress = {};

const persist = () =>
  setValue(BROWSER_DB.KEYS.PROGRESS, progress).catch((error) => {
    console.error('Answers could not be saved in this browser.', error);
  });

export async function loadProgress() {
  progress = (await getValue(BROWSER_DB.KEYS.PROGRESS)) ?? {};
}

export const getAttempt = (questionId) => progress[questionId] ?? null;

export function getStatus(questionId) {
  const attempt = getAttempt(questionId);
  if (!attempt) return STATUS.UNANSWERED;
  return attempt.isCorrect ? STATUS.CORRECT : STATUS.INCORRECT;
}

export function saveAttempt(questionId, attempt) {
  progress = { ...progress, [questionId]: attempt };
  return persist();
}

export function resetAttempt(questionId) {
  const { [questionId]: _removed, ...rest } = progress;
  progress = rest;
  return persist();
}

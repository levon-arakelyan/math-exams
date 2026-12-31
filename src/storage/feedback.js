import { FEEDBACK } from '../config/feedback.js';
import { askServer } from './server.js';
import { readNames } from './students.js';
import { getAccount } from './vault.js';

/** The questions that are on the page now, so that a message says which one it is about */
const openQuestions = new Map();

/** Returns how to forget the question, when it is no longer on the page. */
export function addOpenQuestion(id) {
  openQuestions.set(id, (openQuestions.get(id) ?? 0) + 1);
  return () => {
    const count = openQuestions.get(id) - 1;
    if (count > 0) openQuestions.set(id, count);
    else openQuestions.delete(id);
  };
}

/** Only with a password that the server knows */
export const canSendFeedback = () => Boolean(getAccount().login);

/** `page` is the address without the folder of the site. */
export const sendFeedback = ({ type, text, page }) =>
  askServer(FEEDBACK.PATH, {
    type,
    text,
    page: page.slice(0, FEEDBACK.MAX_PAGE),
    questions: [...openQuestions.keys()].slice(0, FEEDBACK.MAX_QUESTIONS),
    device: `${window.innerWidth}×${window.innerHeight}, ${navigator.userAgent}`.slice(0, FEEDBACK.MAX_DEVICE),
  });

/** For teachers: all messages, with `name` and `isStudent` of the person. Removed ones don't have them. */
export async function loadMessages() {
  const [names, messages] = await Promise.all([readNames(), askServer(FEEDBACK.PATH)]);
  const byId = new Map(names.map(({ id, name, isStudent }) => [id, { name, isStudent }]));
  setCount(messages.filter(({ doneAt }) => !doneAt).length);
  return messages.map((message) => ({ ...message, ...byId.get(message.accountId) }));
}

export async function markMessage(id, isDone) {
  await askServer(FEEDBACK.DONE_PATH, { id, isDone });
  setCount(count + (isDone ? -1 : 1));
}

/** How many messages teachers haven't dealt with yet. It is read once, when the menu first needs it. */
let count = 0;
let isCountRead = false;
const listeners = new Set();
function setCount(next) {
  isCountRead = true;
  count = next;
  listeners.forEach((listener) => listener());
}
export const getMessageCount = () => count;
export function subscribeToMessageCount(listener) {
  listeners.add(listener);
  if (!isCountRead && getAccount().isTeacher && getAccount().login) {
    isCountRead = true;
    askServer(FEEDBACK.COUNT_PATH).then(({ count: found }) => setCount(found), console.warn);
  }
  return () => listeners.delete(listener);
}

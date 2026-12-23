import { EXAMS, findExam } from './config/exams.js';
import { pageAddress, parseRoute, TOPICS_PAGE } from './config/routes.js';
import { STRINGS } from './config/strings.js';
import { findTopic } from './config/topics.js';
import { loadProgress } from './storage/progress-store.js';
import { el } from './ui/dom.js';
import { createExamPage } from './ui/exam-page.js';
import { passGate } from './ui/password-gate.js';
import { createTopicTable } from './ui/topic-table.js';
import { createTopicPage } from './ui/topics-page.js';

const byId = (id) => document.getElementById(id);

/** Pages stay in memory, so each exam keeps its filters and current question. */
const pages = new Map();
let topicTable = null;

const menuLinks = [...EXAMS, { id: TOPICS_PAGE, name: STRINGS.topics.name }].map(({ id, name }) => ({
  id,
  link: el('a', { href: pageAddress(id), class: 'menu-link' }, name),
}));

function markCurrent(pageId) {
  menuLinks.forEach(({ id, link }) => {
    if (id === pageId) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function openPage() {
  const { page, detail } = parseRoute(location.hash);
  const topic = findTopic(detail);
  const isTopicsPage = page === TOPICS_PAGE;
  byId('layout').classList.toggle('is-lesson', isTopicsPage && topic !== null);
  byId('layout').classList.toggle('is-topics', isTopicsPage && topic === null);
  if (isTopicsPage) openTopics(topic);
  else openExam(findExam(page), topic);
}

/** Opens one lesson, or the list of all topics when `topic` is null. */
function openTopics(topic) {
  markCurrent(TOPICS_PAGE);
  document.title = topic?.name ?? STRINGS.topics.pageTitle;
  byId('progress').textContent = '';
  if (topic) {
    byId('layout').replaceChildren(createTopicPage(topic));
  } else {
    topicTable ??= createTopicTable();
    byId('layout').replaceChildren(topicTable.root);
    topicTable.show();
  }
  window.scrollTo(0, 0);
}

/** Opens an exam: only the questions about `topic`, or as it was left when `topic` is null. */
function openExam(exam, topic) {
  if (!pages.has(exam)) pages.set(exam, createExamPage(exam, { progressRoot: byId('progress') }));
  const page = pages.get(exam);
  markCurrent(exam.id);
  document.title = STRINGS.app.pageTitle(exam.name);
  page.filters.classList.toggle('is-open', filterToggle.ariaExpanded === 'true');
  byId('layout').replaceChildren(filterToggle, page.filters, page.practice);
  page.show(topic);
  // The topic is applied once. Going back here later must not undo changes to the filters.
  if (topic) {
    history.replaceState(null, '', pageAddress(exam.id));
    window.scrollTo(0, 0);
  }
}

byId('app-name').textContent = STRINGS.app.name;
byId('app-tagline').textContent = STRINGS.app.tagline;
byId('menu').setAttribute('aria-label', STRINGS.app.menu);

const filterToggle = byId('filter-toggle');
filterToggle.textContent = STRINGS.filters.toggle;
filterToggle.addEventListener('click', () => {
  const isOpen = byId('filters').classList.toggle('is-open');
  filterToggle.setAttribute('aria-expanded', String(isOpen));
});

await passGate(byId('layout'));
byId('menu').replaceChildren(...menuLinks.map(({ link }) => link));
// Practice still works if the browser blocks storage; answers just won't persist.
await loadProgress().catch((error) => console.error(error));
window.addEventListener('hashchange', openPage);
openPage();

import { EXAMS, findExam } from './config/exams.js';
import { pageAddress, parseRoute, TOPICS_PAGE } from './config/routes.js';
import { EXAM_STRINGS, STRINGS, TOPICS_STRINGS } from './config/strings.js';
import { findTopic, getTopicName } from './config/topics.js';
import { loadProgress } from './storage/progress-store.js';
import { getTopicLanguage, setTopicLanguage } from './storage/topic-language.js';
import { el } from './ui/dom.js';
import { createExamPage } from './ui/exam-page.js';
import { passGate } from './ui/password-gate.js';
import { createTopicListState, createTopicTable } from './ui/topic-table.js';
import { createTopicPage } from './ui/topics-page.js';

const byId = (id) => document.getElementById(id);

/** Pages stay in memory, so each exam keeps its filters and current question. */
const pages = new Map();
const topicListState = createTopicListState();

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
  if (isTopicsPage) {
    openTopics(topic);
    window.scrollTo(0, 0);
  } else {
    openExam(findExam(page), topic);
  }
}

/** Opens one lesson, or the list of all topics when `topic` is null. */
function openTopics(topic) {
  markCurrent(TOPICS_PAGE);
  const language = getTopicLanguage();
  document.title = topic ? getTopicName(topic, language) : TOPICS_STRINGS[language].pageTitle;
  byId('progress').textContent = '';
  const changeLanguage = (chosen) => {
    setTopicLanguage(chosen);
    openTopics(topic);
    // The pressed button was replaced, so keyboard users continue on the new one.
    byId('layout').querySelector('[aria-pressed="true"]').focus();
  };
  if (topic) {
    byId('layout').replaceChildren(createTopicPage(topic, language, changeLanguage));
  } else {
    const table = createTopicTable(topicListState, language, changeLanguage);
    byId('layout').replaceChildren(table.root);
    table.show();
  }
}

/** Opens an exam: only the questions about `topic`, or as it was left when `topic` is null. */
function openExam(exam, topic) {
  if (!pages.has(exam)) pages.set(exam, createExamPage(exam, { progressRoot: byId('progress') }));
  const page = pages.get(exam);
  markCurrent(exam.id);
  const text = EXAM_STRINGS[exam.language];
  document.title = text.app.pageTitle(exam.name);
  filterToggle.textContent = text.filters.toggle;
  filterToggle.lang = exam.language;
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

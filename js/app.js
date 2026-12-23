import { EXAMS, findExam } from './config/exams.js';
import { STRINGS } from './config/strings.js';
import { loadProgress } from './storage/progress-store.js';
import { el } from './ui/dom.js';
import { createExamPage } from './ui/exam-page.js';
import { passGate } from './ui/password-gate.js';

const byId = (id) => document.getElementById(id);

/** Pages stay in memory, so each exam keeps its filters and current question. */
const pages = new Map();

const menuLinks = EXAMS.map(({ id, name }) => el('a', { href: `#${id}`, class: 'menu-link' }, name));

function openExam() {
  const exam = findExam(location.hash.slice(1));
  if (!pages.has(exam)) pages.set(exam, createExamPage(exam, { progressRoot: byId('progress') }));
  const page = pages.get(exam);
  EXAMS.forEach(({ id }, i) => {
    if (id === exam.id) menuLinks[i].setAttribute('aria-current', 'page');
    else menuLinks[i].removeAttribute('aria-current');
  });
  document.title = STRINGS.app.pageTitle(exam.name);
  page.filters.classList.toggle('is-open', filterToggle.ariaExpanded === 'true');
  byId('layout').replaceChildren(filterToggle, page.filters, page.practice);
  page.show();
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
byId('menu').replaceChildren(...menuLinks);
// Practice still works if the browser blocks storage; answers just won't persist.
await loadProgress().catch((error) => console.error(error));
window.addEventListener('hashchange', openExam);
openExam();

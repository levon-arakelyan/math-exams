import { EXAMS } from '../config/exams.js';
import { pageAddress, practiceAddress, topicAddress, TOPICS_PAGE } from '../config/routes.js';
import { STRINGS } from '../config/strings.js';
import { DIFFICULTIES, getDifficulty } from '../config/taxonomy.js';
import { TOPICS } from '../config/topics.js';
import { countQuestions, isInExam } from '../services/topic-list.js';
import { loadQuestions } from '../storage/question-store.js';
import { loadLessons } from '../storage/topic-store.js';
import { difficultyMeter, el } from './dom.js';
import { createMarkupRenderer } from './question-markup.js';

const TEXT = STRINGS.topics;

const examsOf = (topic) => EXAMS.filter(({ id }) => isInExam(topic, id));

const examBadges = (topic) =>
  el('span', { class: 'badges' }, examsOf(topic).map(({ name }) => el('span', { class: 'badge' }, name)));

/** One lesson. Its text appears as soon as it is loaded. */
export function createTopicPage(topic) {
  const body = el('div', { class: 'lesson-body' }, el('p', { class: 'notice' }, STRINGS.app.loading));
  loadLessons().then(
    (lessons) => body.replaceChildren(...renderLesson(lessons[topic.id])),
    (error) => {
      console.error(error);
      body.replaceChildren(el('p', { class: 'notice is-error' }, TEXT.loadError));
    },
  );
  return el(
    'main',
    { class: 'topics' },
    el('a', { class: 'text-link', href: pageAddress(TOPICS_PAGE) }, TEXT.back),
    el(
      'article',
      { class: 'lesson' },
      el('header', { class: 'lesson-head' }, el('h2', {}, topic.name), examBadges(topic)),
      body,
      section(TEXT.practice, el('div', { class: 'practice-links' }, examsOf(topic).map((exam) => practiceLink(topic, exam)))),
    ),
    neighborLinks(topic),
  );
}

const section = (title, ...children) =>
  el('section', { class: 'lesson-section' }, el('h3', {}, title), ...children);

function renderLesson(lesson) {
  const render = createMarkupRenderer(lesson);
  return [
    section(TEXT.idea, render(lesson.idea)),
    section(
      TEXT.rules,
      lesson.rules.map(({ title, text }) => el('div', { class: 'lesson-rule' }, el('h4', {}, title), render(text))),
    ),
    section(
      TEXT.examples,
      lesson.examples.map((example, index) => renderExample(example, index + 1, render)),
    ),
    section(
      TEXT.mistakes,
      el('ul', { class: 'mistakes' }, lesson.mistakes.map((text) => el('li', {}, render(text)))),
    ),
  ];
}

/** The solution is closed at first, so students can try the example themselves. */
const renderExample = ({ difficulty, question, solution }, number, render) =>
  el(
    'div',
    { class: 'example' },
    el('div', { class: 'example-head' }, el('h4', {}, TEXT.example(number)), difficultyMeter(getDifficulty(difficulty), DIFFICULTIES)),
    render(question),
    el('details', { class: 'solution' }, el('summary', {}, TEXT.solution), render(solution)),
  );

function practiceLink(topic, exam) {
  const link = el(
    'a',
    { class: 'practice-link', href: practiceAddress(exam.id, topic.id) },
    TEXT.practiceExam(exam.name),
  );
  // The link works without the number, so a failure here is not shown.
  loadQuestions(exam.dataDir).then(
    (questions) => {
      link.textContent = TEXT.practiceCount(exam.name, countQuestions(topic, exam.id, questions));
    },
    (error) => console.error(error),
  );
  return link;
}

function neighborLinks(topic) {
  const index = TOPICS.indexOf(topic);
  const link = (neighbor, className, label) =>
    neighbor && el('a', { class: `text-link ${className}`, href: topicAddress(neighbor.id) }, label(neighbor.name));
  return el(
    'nav',
    { class: 'topic-neighbors', 'aria-label': TEXT.neighbors },
    link(TOPICS[index - 1], 'is-previous', TEXT.previous),
    link(TOPICS[index + 1], 'is-next', TEXT.next),
  );
}

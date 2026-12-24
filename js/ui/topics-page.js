import { EXAMS, findExam } from '../config/exams.js';
import { pageAddress, practiceAddress, topicAddress, TOPICS_PAGE } from '../config/routes.js';
import { EXAM_STRINGS, TOPICS_STRINGS } from '../config/strings.js';
import { DIFFICULTIES, getDifficulty } from '../config/taxonomy.js';
import { getTopicName, TOPICS } from '../config/topics.js';
import { countQuestions, isInExam } from '../services/topic-list.js';
import { loadQuestions } from '../storage/question-store.js';
import { loadLessons } from '../storage/topic-store.js';
import { difficultyMeter, el } from './dom.js';
import { createLanguageSwitch } from './language-switch.js';
import { createMarkupRenderer } from './question-markup.js';

const examsOf = (topic) => EXAMS.filter(({ id }) => isInExam(topic, id));

const examBadges = (exams) =>
  el('span', { class: 'badges' }, exams.map(({ name }) => el('span', { class: 'badge' }, name)));

/** One lesson in a language. Its text appears as soon as it is loaded. */
export function createTopicPage(topic, language, onLanguageChange) {
  const TEXT = TOPICS_STRINGS[language];
  const body = el('div', { class: 'lesson-body' }, el('p', { class: 'notice' }, EXAM_STRINGS[language].app.loading));
  loadLessons(language).then(
    (lessons) => body.replaceChildren(...renderLesson(lessons[topic.id], language)),
    (error) => {
      console.error(error);
      body.replaceChildren(el('p', { class: 'notice is-error' }, TEXT.loadError));
    },
  );
  return el(
    'main',
    { class: 'topics', lang: language },
    el(
      'div',
      { class: 'topics-head' },
      el('a', { class: 'text-link', href: pageAddress(TOPICS_PAGE) }, TEXT.back),
      createLanguageSwitch(language, TEXT.language, onLanguageChange),
    ),
    el(
      'article',
      { class: 'lesson' },
      el('header', { class: 'lesson-head' }, el('h2', {}, getTopicName(topic, language)), examBadges(examsOf(topic))),
      body,
      section(TEXT.practice, el('div', { class: 'practice-links' }, examsOf(topic).map((exam) => practiceLink(topic, exam, TEXT)))),
    ),
    neighborLinks(topic, language),
  );
}

const section = (title, ...children) =>
  el('section', { class: 'lesson-section' }, el('h3', {}, title), ...children);

function renderLesson(lesson, language) {
  const TEXT = TOPICS_STRINGS[language];
  const render = createMarkupRenderer(lesson);
  return [
    section(TEXT.idea, render(lesson.idea)),
    section(
      TEXT.rules,
      lesson.rules.map((rule) => renderRule(rule, render)),
    ),
    section(
      TEXT.examples,
      lesson.examples.map((example, index) => renderExample(example, index + 1, render, language)),
    ),
    section(
      TEXT.mistakes,
      el('ul', { class: 'mistakes' }, lesson.mistakes.map((text) => el('li', {}, render(text)))),
    ),
  ];
}

/** `exams` holds the IDs of the exams that need this rule. Without it, the rule is for all of them. */
function renderRule({ title, text, exams }, render) {
  return el(
    'div',
    { class: 'lesson-rule' },
    el('div', { class: 'lesson-rule-head' }, el('h4', {}, title), exams && examBadges(exams.map(findExam))),
    render(text),
  );
}

/** The solution is closed at first, so students can try the example themselves. */
function renderExample({ difficulty, question, solution }, number, render, language) {
  const TEXT = TOPICS_STRINGS[language];
  const { id, level } = getDifficulty(difficulty);
  const name = EXAM_STRINGS[language].filters.difficultyNames[id];
  return el(
    'div',
    { class: 'example' },
    el('div', { class: 'example-head' }, el('h4', {}, TEXT.example(number)), difficultyMeter({ level, name }, DIFFICULTIES)),
    render(question),
    el('details', { class: 'solution' }, el('summary', {}, TEXT.solution), render(solution)),
  );
}

function practiceLink(topic, exam, TEXT) {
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

function neighborLinks(topic, language) {
  const TEXT = TOPICS_STRINGS[language];
  const index = TOPICS.indexOf(topic);
  const link = (neighbor, className, label) =>
    neighbor && el('a', { class: `text-link ${className}`, href: topicAddress(neighbor.id) }, label(getTopicName(neighbor, language)));
  return el(
    'nav',
    { class: 'topic-neighbors', 'aria-label': TEXT.neighbors },
    link(TOPICS[index - 1], 'is-previous', TEXT.previous),
    link(TOPICS[index + 1], 'is-next', TEXT.next),
  );
}

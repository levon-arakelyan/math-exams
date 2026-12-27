import { LESSON_PARTS } from '../../config/admin.js';
import { getExamLanguages } from './documents.js';

/** All of these return new documents and leave the given ones as they were. */

const without = (object, key) => {
  const { [key]: _removed, ...others } = object;
  return others;
};
const mapValues = (object, change) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [key, change(value, key)]));

export const createLesson = () => ({ idea: '', rules: [], types: [], mistakes: [], figures: {} });

/** Returns the list with the item moved by `step`, if there is a place for it. */
export function moveItem(list, index, step) {
  const target = index + step;
  if (target < 0 || target >= list.length) return list;
  return list.with(index, list[target]).with(target, list[index]);
}

const changeStructure = (documents, changes) => ({
  ...documents,
  structure: { ...documents.structure, ...changes },
});

/** `change` gets the list of categories of the exam and returns the new one. */
export const changeGroups = (documents, examId, change) =>
  changeStructure(documents, {
    exams: { ...documents.structure.exams, [examId]: change(documents.structure.exams[examId]) },
  });

const changeGroup = (documents, examId, category, change) =>
  changeGroups(documents, examId, (groups) =>
    groups.map((group) => (group.category === category ? { ...group, topics: change(group.topics) } : group)),
  );

export const moveCategory = (documents, examId, index, step) =>
  changeGroups(documents, examId, (groups) => moveItem(groups, index, step));

export const moveTopic = (documents, examId, category, index, step) =>
  changeGroup(documents, examId, category, (topics) => moveItem(topics, index, step));

export const moveTopicTo = (documents, examId, id, category) =>
  changeGroups(documents, examId, (groups) =>
    groups.map((group) => {
      if (group.category === category) return { ...group, topics: [...group.topics, id] };
      return { ...group, topics: group.topics.filter((topic) => topic !== id) };
    }),
  );

export const hasTopic = (groups, id) => groups.some(({ topics }) => topics.includes(id));

/** The exams that show the topic, and those that have the category. */
export const getExamsOfTopic = ({ structure }, id) =>
  Object.keys(structure.exams).filter((examId) => hasTopic(structure.exams[examId], id));
export const getExamsOfCategory = ({ structure }, id) =>
  Object.keys(structure.exams).filter((examId) =>
    structure.exams[examId].some(({ category }) => category === id),
  );

const getFreeCategoryId = ({ structure }, examId) => {
  let number = structure.exams[examId].length + 1;
  while (`${examId}-category-${number}` in structure.categories) number += 1;
  return `${examId}-category-${number}`;
};

export const setCategoryNames = (documents, id, names) =>
  changeStructure(documents, { categories: { ...documents.structure.categories, [id]: names } });

export function addCategory(documents, examId, names) {
  const id = getFreeCategoryId(documents, examId);
  return changeGroups(setCategoryNames(documents, id, names), examId, (groups) => [
    ...groups,
    { category: id, topics: [] },
  ]);
}

/** Gives the exam its own category with these names, and the others keep the shared one. */
export function separateCategory(documents, examId, category, names) {
  const id = getFreeCategoryId(documents, examId);
  return changeGroups(setCategoryNames(documents, id, names), examId, (groups) =>
    groups.map((group) => (group.category === category ? { ...group, category: id } : group)),
  );
}

export function removeCategory(documents, examId, id) {
  const changed = changeGroups(documents, examId, (groups) => groups.filter(({ category }) => category !== id));
  if (getExamsOfCategory(changed, id).length > 0) return changed;
  return changeStructure(changed, { categories: without(changed.structure.categories, id) });
}

export const setTopicTexts = (documents, id, texts) =>
  changeStructure(documents, {
    topics: { ...documents.structure.topics, [id]: { ...documents.structure.topics[id], texts } },
  });

export const setLesson = (documents, language, id, lesson) => ({
  ...documents,
  lessons: {
    ...documents.lessons,
    [language]: { ...documents.lessons[language], [id]: lesson },
  },
});

/** Shows a picture in the lesson in another language too. Its description there stays. */
export function copyPicture(documents, id, name, from, to) {
  const picture = documents.lessons[from][id].figures[name];
  const lesson = documents.lessons[to][id] ?? createLesson();
  const alt = lesson.figures?.[name]?.alt ?? '';
  return setLesson(documents, to, id, {
    ...lesson,
    figures: { ...lesson.figures, [name]: { ...picture, alt } },
  });
}

/** The same value with `change` applied to all texts in it. */
const mapTexts = (value, change) => {
  if (typeof value === 'string') return change(value);
  if (Array.isArray(value)) return value.map((item) => mapTexts(item, change));
  if (value === null || typeof value !== 'object') return value;
  return mapValues(value, (item) => mapTexts(item, change));
};

/** Renames a picture of a lesson, also where the texts show it, in all languages that have it. */
export const renamePicture = (documents, id, from, to) => ({
  ...documents,
  lessons: mapValues(documents.lessons, (lessons) => {
    if (!lessons[id]?.figures?.[from]) return lessons;
    const { figures, ...texts } = lessons[id];
    const renamed = Object.entries(figures).map(([name, figure]) => [name === from ? to : name, figure]);
    return {
      ...lessons,
      [id]: {
        ...mapTexts(texts, (text) => text.replaceAll(`![${from}]`, `![${to}]`)),
        figures: Object.fromEntries(renamed),
      },
    };
  }),
});

/** Shows a topic that is already in another exam. */
export const showTopic = (documents, examId, category, id) =>
  changeGroup(documents, examId, category, (topics) => [...topics, id]);

export function addTopic(documents, examId, category, id, texts) {
  const named = showTopic(setTopicTexts(documents, id, texts), examId, category, id);
  return getExamLanguages(examId).reduce(
    (result, language) => setLesson(result, language, id, createLesson()),
    named,
  );
}

const forgetSkills = (documents, examId, id) => {
  const topic = documents.structure.topics[id];
  if (!topic?.skills?.[examId]) return documents;
  const skills = without(topic.skills, examId);
  const { skills: _old, ...others } = topic;
  return changeStructure(documents, {
    topics: {
      ...documents.structure.topics,
      [id]: Object.keys(skills).length > 0 ? { ...others, skills } : others,
    },
  });
};

/** Removes the topic from the exam. Without exams, the topic and its lesson are deleted. */
export function removeTopic(documents, examId, id) {
  const changed = forgetSkills(
    changeGroups(documents, examId, (groups) =>
      groups.map((group) => ({ ...group, topics: group.topics.filter((topic) => topic !== id) })),
    ),
    examId,
    id,
  );
  if (getExamsOfTopic(changed, id).length > 0) return changed;
  return {
    ...changeStructure(changed, { topics: without(changed.structure.topics, id) }),
    lessons: mapValues(changed.lessons, (lessons) => without(lessons, id)),
  };
}

/** The topics of a question in its exam: its own list, or those that name its skill. */
export function getQuestionTopics({ structure, tags }, { key, examId, skill }) {
  if (tags[key]) return tags[key];
  return structure.exams[examId]
    .flatMap(({ topics }) => topics)
    .filter((id) => structure.topics[id]?.skills?.[examId]?.includes(skill));
}

export const setQuestionTopics = (documents, { key }, topics) => ({
  ...documents,
  tags: { ...documents.tags, [key]: topics },
});

/** Every question of `questions` about `from` becomes one about `to`. */
export function replaceQuestionTopic(documents, questions, from, to) {
  const tags = { ...documents.tags };
  for (const question of questions) {
    const topics = getQuestionTopics(documents, question);
    if (!topics.includes(from)) continue;
    tags[question.key] = [...new Set(topics.map((id) => (id === from ? to : id)))];
  }
  return { ...documents, tags };
}

/** A copy for one exam has only the parts of this exam, so their `exams` lists are not needed. */
const separateLesson = (lesson, examId) => ({
  ...lesson,
  ...Object.fromEntries(
    LESSON_PARTS.filter((name) => lesson[name]).map((name) => [
      name,
      lesson[name]
        .filter(({ exams }) => !exams || exams.includes(examId))
        .map(({ exams: _exams, ...part }) => part),
    ]),
  ),
});

/** The exam gets its own copy of a shared topic, with its questions. The others keep the old one. */
export function separateTopic(documents, questions, examId, id, newId) {
  const own = questions.filter((question) => question.examId === examId);
  const { skills: _skills, ...topic } = documents.structure.topics[id];
  const retagged = replaceQuestionTopic(documents, own, id, newId);
  const copied = {
    ...changeStructure(retagged, { topics: { ...retagged.structure.topics, [newId]: topic } }),
    lessons: mapValues(retagged.lessons, (lessons) =>
      lessons[id] ? { ...lessons, [newId]: separateLesson(lessons[id], examId) } : lessons,
    ),
  };
  return forgetSkills(
    changeGroups(copied, examId, (groups) =>
      groups.map((group) => ({ ...group, topics: group.topics.map((topicId) => (topicId === id ? newId : topicId)) })),
    ),
    examId,
    id,
  );
}

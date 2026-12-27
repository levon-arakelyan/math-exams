import { LANGUAGE, SITE_LANGUAGE } from '../config/constants.js';

/**
 * The topics of all exams, from BANK.STRUCTURE_FILE. It is encrypted, so it is set when the site
 * is unlocked, before any page is shown.
 *   exams:      by exam, its categories in reading order: [{ category, topics: [ID] }]
 *   categories: names by category and language
 *   topics:     by topic: { texts: { [language]: { name, summary } }, skills }
 * The ID of a topic is a part of the address (/sat/topics/circles), the key of the lesson in the
 * files with the lessons, and the tag in the `topics` list of a question. `skills` lists, by exam,
 * the skills whose questions count for the topic when they have no `topics` list of their own.
 */
let structure = { exams: {}, categories: {}, topics: {} };

export const setTopicStructure = (loaded) => {
  structure = loaded;
};

export const getGroups = (examId) => structure.exams[examId] ?? [];

export const findTopic = (id) => structure.topics[id] && { id, ...structure.topics[id] };

/** Texts missing in a language are taken from another one: some exams are only in Armenian. */
export const pickText = (texts, language) =>
  texts?.[language] ?? texts?.[SITE_LANGUAGE] ?? texts?.[LANGUAGE.ARMENIAN];

export const getTopicName = (id, language) =>
  pickText(structure.topics[id]?.texts, language)?.name ?? id;
export const getTopicSummary = (id, language) =>
  pickText(structure.topics[id]?.texts, language)?.summary ?? '';
export const getCategoryName = (id, language) =>
  pickText(structure.categories[id], language) ?? id;

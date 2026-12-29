import { useTranslation } from 'react-i18next';
import { ANSWER_TYPE, EXERCISE_STATUS } from '../config/constants.js';
import { DIFFICULTIES } from '../config/taxonomy.js';
import { isSameSection } from '../services/exercises.js';
import { NO_FILTERS } from '../services/filters.js';
import { getCategoryName, getTopicName } from '../services/topic-structure.js';

const DIFFICULTY_IDS = DIFFICULTIES.map(({ id }) => id);

/** The skills by name, or only the domain when all its skills are chosen. */
const getSkillNames = ({ domains }, chosen) =>
  domains.flatMap(({ name, skills }) => {
    const found = skills.filter(({ id }) => chosen.includes(id));
    return found.length === skills.length ? [name] : found.map((skill) => skill.name);
  });

/**
 * The filters that are chosen, as they are called on the page: [{ name, without }]. `without` has
 * the changes to the filters that remove this one. `books` is from getBooks, for exams that have
 * them.
 */
export function useFilterNames(exam, filters, books = []) {
  const { t, i18n } = useTranslation();
  const { search, category, topicId, statuses, difficulties, answerTypes, skills } = filters;
  const { book, chapter, section } = filters.id;
  const text = search.trim();
  const sectionName = books
    .flatMap(({ chapters }) => chapters.flatMap(({ sections }) => sections))
    .find(({ place }) => isSameSection(place, filters.id))?.name;

  const atPlace = (place) => ({ id: { ...NO_FILTERS.id, ...place } });
  // Several values of a group are one filter, in the order in which they are on the page.
  const group = (key, namesKey, ids, chosen) =>
    chosen.length > 0 && {
      name: t(`chosenFilters.${key}`, {
        values: ids
          .filter((id) => chosen.includes(id))
          .map((id) => t(`${namesKey}.${id}`))
          .join(', '),
      }),
      without: { [key]: [] },
    };

  return [
    book && { name: t(`books.${book}`), without: atPlace() },
    chapter && { name: t('shtemaran.path.chapter', { number: chapter }), without: atPlace({ book }) },
    sectionName && {
      name: t('shtemaran.sectionName', { number: section, name: sectionName }),
      without: atPlace({ book, chapter }),
    },
    text && { name: t('chosenFilters.search', { text }), without: { search: '' } },
    category && {
      name: getCategoryName(category, i18n.language),
      without: { category: '', topicId: '' },
    },
    topicId && { name: getTopicName(topicId, i18n.language), without: { topicId: '' } },
    group('difficulties', 'difficulty', DIFFICULTY_IDS, difficulties),
    group('statuses', 'status', Object.values(EXERCISE_STATUS), statuses),
    group('answerTypes', 'answerType', Object.values(ANSWER_TYPE), answerTypes),
    ...getSkillNames(exam, skills).map((name) => ({ name, without: { skills: [] } })),
  ].filter(Boolean);
}

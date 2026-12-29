import { useMemo, useState } from 'react';
import { findAnyExam } from '../config/all-exams.js';
import {
  findPageIndex,
  getBooks,
  getIdParts,
  isSameSection,
  showAllQuestions,
} from '../services/exercises.js';
import { findExercises, NO_FILTERS } from '../services/filters.js';
import { getChosenTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { useExamSession } from './useExamSession.js';
import { useLoaded } from './useLoaded.js';

const NO_QUESTIONS = [];
const NO_IDS = [];

/**
 * The question bank of an exam with printed books. `books` is from getBooks, and `pages` are the
 * exercises that the filters found. `page` is the open one, or undefined if there are none, and
 * `section` is its section. `sectionPages` are those of `pages` that are in this section. A page has
 * only the questions that the filters found, until `showAll` is called or the filters change.
 */
export function useShtemaran(exam) {
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const session = useExamSession(exam.id);
  const { filters, progress, pageId, setFilters, openPage } = session;

  const books = useMemo(() => getBooks(exam, questions), [exam, questions]);
  const found = useMemo(() => {
    const topics = getChosenTopics(findAnyExam(exam.id), filters);
    return findExercises(questions, filters, { examId: exam.id, topics, progress });
  }, [exam, questions, filters, progress]);

  const [whole, setWhole] = useState({ filters, ids: [] });
  const wholeIds = whole.filters === filters ? whole.ids : NO_IDS;
  const pages = useMemo(
    () => found.map((item) => (wholeIds.includes(item.id) ? showAllQuestions(item) : item)),
    [found, wholeIds],
  );

  const index = findPageIndex(pages, pageId);
  const page = pages[index];
  const place = page && getIdParts(page.id);
  const section =
    place &&
    books
      .flatMap(({ chapters }) => chapters.flatMap(({ sections }) => sections))
      .find((item) => isSameSection(item.place, place));

  const sectionPages = useMemo(
    () => pages.filter(({ id }) => section && isSameSection(getIdParts(id), section.place)),
    [pages, section],
  );

  return {
    isLoaded: Boolean(data),
    error,
    questions,
    books,
    filters,
    change: (changes) => setFilters({ ...filters, ...changes }),
    /** Without a value, the parts of the place mean "all". */
    setPlace: (wanted) => setFilters({ ...filters, id: { ...NO_FILTERS.id, ...wanted } }),
    clear: () => setFilters(NO_FILTERS),
    pages,
    index,
    page,
    section,
    sectionPages,
    goTo: (position) => pages[position] && openPage(pages[position].id),
    openPage,
    showAll: () => setWhole({ filters, ids: [...wholeIds, page.id] }),
  };
}

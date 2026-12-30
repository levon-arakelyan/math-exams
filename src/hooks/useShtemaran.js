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
import { ALL_BOOKS, isInMerged, mergeBooks, shareAnswers } from '../services/merged-books.js';
import { getChosenTopics } from '../services/topic-list.js';
import { questionLoader } from '../storage/bank.js';
import { useExamSession } from './useExamSession.js';
import { useLoaded } from './useLoaded.js';

const NO_QUESTIONS = [];
const NO_IDS = [];
const NO_SECTIONS = [];

/**
 * The question bank of an exam with printed books. `books` is from getBooks. While no book is
 * chosen, `isMerged` is true and it has only the merged one. `pages` are the exercises that the filters found. `page` is the open one, or undefined if there are none, and
 * `section` is its section. `sectionPages` are those of `pages` that are in this section. A page has
 * only the questions that the filters found, until `showAll` is called or the filters change.
 */
export function useShtemaran(exam) {
  const { data, error } = useLoaded(questionLoader, exam.dataDir);
  const questions = data ?? NO_QUESTIONS;
  const session = useExamSession(exam.id);
  const { filters, progress, pageId, setFilters, openPage } = session;

  const books = useMemo(() => getBooks(exam, questions), [exam, questions]);
  const isMerged = filters.id.book === ALL_BOOKS;
  const merged = useMemo(
    () => (isMerged ? mergeBooks(books, questions) : null),
    [isMerged, books, questions],
  );
  const mergedSections = useMemo(
    () => merged?.chapters.flatMap(({ sections }) => sections) ?? NO_SECTIONS,
    [merged],
  );
  const found = useMemo(() => {
    const topics = getChosenTopics(findAnyExam(exam.id), filters);
    const options = { examId: exam.id, topics, progress };
    if (!merged) return findExercises(questions, filters, options);
    options.progress = shareAnswers(progress, merged.copies);
    // The number of a merged section is another one in the books, so its name is looked for.
    const chosen = mergedSections.find((item) => isSameSection(item.place, filters.id));
    const inBooks = chosen
      ? { ...filters, id: { ...filters.id, section: '' }, skills: [chosen.skill] }
      : filters;
    return findExercises(merged.questions, inBooks, { ...options, allQuestions: questions });
  }, [exam, questions, merged, mergedSections, filters, progress]);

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

  const sectionPages = useMemo(() => {
    if (!section) return [];
    const mergedSection = mergedSections.find((item) => isInMerged(item, page.questions[0]));
    return pages.filter(({ id, questions: [question] }) =>
      mergedSection
        ? isInMerged(mergedSection, question)
        : isSameSection(getIdParts(id), section.place),
    );
  }, [pages, page, section, mergedSections]);

  return {
    isLoaded: Boolean(data),
    error,
    questions: merged?.questions ?? questions,
    /** For SharedProgress, if no book is chosen */
    copies: merged?.copies,
    books: merged ? [merged] : books,
    isMerged,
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

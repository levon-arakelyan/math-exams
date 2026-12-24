import { PRINT, STATUS } from '../config/constants.js';
import { EXAM_STRINGS } from '../config/strings.js';
import { createPages } from '../services/exercises.js';
import { filterQuestions } from '../services/filters.js';
import { getStatus } from '../storage/progress-store.js';
import { loadQuestions } from '../storage/question-store.js';
import { el } from './dom.js';
import { createFilterPanel } from './filter-panel.js';
import { createPracticeView } from './practice-view.js';
import { printPages } from './print-sheet.js';

/** The filters and questions of one exam. Questions are loaded the first time it is shown. */
export function createExamPage(exam, { progressRoot }) {
  const text = EXAM_STRINGS[exam.language];
  const filters = el('aside', { id: 'filters', class: 'filters', lang: exam.language });
  const practice = el('main', { id: 'practice', class: 'practice', lang: exam.language });
  let questions = [];
  let pages = [];
  let loading = null;

  const isVisible = () => practice.isConnected;

  const renderProgress = () => {
    // Loading may finish after another exam was opened.
    if (!isVisible()) return;
    const answered = questions.filter(({ id }) => getStatus(id) !== STATUS.UNANSWERED).length;
    progressRoot.lang = exam.language;
    progressRoot.textContent = text.app.progress(answered, questions.length);
  };

  /**
   * The list is only re-filtered when filters or the bank change, not after answering.
   * Otherwise a question would vanish from "Unanswered" before you read the explanation.
   */
  const applyFilters = () => {
    const matches = filterQuestions(questions, panel.getFilters(), { examId: exam.id, getStatus });
    pages = createPages(matches, questions);
    panel.setMatchCount(matches.length);
    view.setPages(pages, questions.length);
  };

  const downloadMatches = async () => {
    const { length } = pages.flatMap((page) => page.questions);
    if (length > PRINT.CONFIRM_ABOVE && !confirm(text.print.confirm(length))) return;
    try {
      await printPages(pages, exam.printTitle, exam.language);
    } catch (error) {
      console.error(error);
      alert(text.print.error);
    }
  };

  const panel = createFilterPanel(filters, {
    domains: exam.domains,
    language: exam.language,
    onChange: applyFilters,
    onDownload: downloadMatches,
  });
  const view = createPracticeView(practice, { text, onProgressChange: renderProgress });

  const load = async () => {
    practice.replaceChildren(el('p', { class: 'notice' }, text.app.loading));
    progressRoot.textContent = '';
    try {
      questions = await loadQuestions(exam.dataDir);
      panel.setQuestions(questions);
      applyFilters();
    } catch (error) {
      console.error(error);
      practice.replaceChildren(el('p', { class: 'notice is-error' }, text.app.loadError));
      loading = null;
    }
  };

  return {
    filters,
    practice,
    /** Shows only the questions about a topic, or keeps the current filters when it is null. */
    async show(topic) {
      if (topic) {
        panel.selectTopic(topic);
        // While the questions are still loading, load() applies the filters.
        if (questions.length > 0) applyFilters();
      }
      loading ??= load();
      await loading;
      renderProgress();
    },
  };
}

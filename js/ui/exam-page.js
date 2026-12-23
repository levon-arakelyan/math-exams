import { PRINT, STATUS } from '../config/constants.js';
import { STRINGS } from '../config/strings.js';
import { filterQuestions } from '../services/filters.js';
import { getStatus } from '../storage/progress-store.js';
import { loadQuestions } from '../storage/question-store.js';
import { el } from './dom.js';
import { createFilterPanel } from './filter-panel.js';
import { createPracticeView } from './practice-view.js';
import { printQuestions } from './print-sheet.js';

/** The filters and questions of one exam. Questions are loaded the first time it is shown. */
export function createExamPage(exam, { progressRoot }) {
  const filters = el('aside', { id: 'filters', class: 'filters' });
  const practice = el('main', { id: 'practice', class: 'practice' });
  let questions = [];
  let matches = [];
  let loading = null;

  const isVisible = () => practice.isConnected;

  const renderProgress = () => {
    // Loading may finish after another exam was opened.
    if (!isVisible()) return;
    const answered = questions.filter(({ id }) => getStatus(id) !== STATUS.UNANSWERED).length;
    progressRoot.textContent = STRINGS.app.progress(answered, questions.length);
  };

  /**
   * The list is only re-filtered when filters or the bank change, not after answering.
   * Otherwise a question would vanish from "Unanswered" before you read the explanation.
   */
  const applyFilters = () => {
    matches = filterQuestions(questions, panel.getFilters(), getStatus);
    panel.setMatchCount(matches.length);
    view.setQuestions(matches, questions.length);
  };

  const downloadMatches = async () => {
    const { length } = matches;
    if (length > PRINT.CONFIRM_ABOVE && !confirm(STRINGS.print.confirm(length))) return;
    try {
      await printQuestions(matches, exam.printTitle);
    } catch (error) {
      console.error(error);
      alert(STRINGS.print.error);
    }
  };

  const panel = createFilterPanel(filters, {
    domains: exam.domains,
    onChange: applyFilters,
    onDownload: downloadMatches,
  });
  const view = createPracticeView(practice, { onProgressChange: renderProgress });

  const load = async () => {
    practice.replaceChildren(el('p', { class: 'notice' }, STRINGS.app.loading));
    progressRoot.textContent = '';
    try {
      questions = await loadQuestions(exam.dataDir);
      panel.setQuestions(questions);
      applyFilters();
    } catch (error) {
      console.error(error);
      practice.replaceChildren(el('p', { class: 'notice is-error' }, STRINGS.app.loadError));
      loading = null;
    }
  };

  return {
    filters,
    practice,
    async show() {
      loading ??= load();
      await loading;
      renderProgress();
    },
  };
}

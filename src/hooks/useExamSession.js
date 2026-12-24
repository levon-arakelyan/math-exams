import { NO_FILTERS } from '../services/filters.js';
import { usePageState } from './usePageState.jsx';
import { useProgress } from './useProgress.jsx';

const NEW_SESSION = { filters: NO_FILTERS, progress: {}, pageId: null };

/**
 * The filters and the current page of an exam. `progress` holds the answers from when the filters
 * were last changed. With the newest answers, a question would vanish from "Unanswered" before you
 * read the explanation.
 */
export function useExamSession(examId) {
  const { progress } = useProgress();
  const [session, setSession] = usePageState(examId, NEW_SESSION);
  return {
    ...session,
    setFilters: (filters) => setSession({ ...session, filters, progress }),
    openPage: (pageId) => setSession({ ...session, pageId }),
  };
}

import { EXAMS } from '../config/exams.js';
import { NO_FILTERS } from '../services/filters.js';
import { usePageState } from './usePageState.jsx';
import { useProgress } from './useProgress.jsx';

/** By exam. Those with printed books open at their first section. */
const NEW_SESSIONS = Object.fromEntries(
  EXAMS.map(({ id, startPlace }) => [
    id,
    {
      filters: { ...NO_FILTERS, id: { ...NO_FILTERS.id, ...startPlace } },
      progress: {},
      pageId: null,
    },
  ]),
);

/**
 * The filters and the current page of an exam. `progress` holds the answers from when the filters
 * were last changed. With the newest answers, a question would vanish from "Unanswered" before you
 * read the explanation.
 */
export function useExamSession(examId) {
  const { progress } = useProgress();
  const [session, setSession] = usePageState(examId, NEW_SESSIONS[examId]);
  return {
    ...session,
    setFilters: (filters) => setSession({ ...session, filters, progress }),
    openPage: (pageId) => setSession({ ...session, pageId }),
  };
}

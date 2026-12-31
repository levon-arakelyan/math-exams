import { Outlet, ScrollRestoration } from 'react-router';
import { Background } from '../components/background/Background.jsx';
import { Feedback } from '../components/feedback/Feedback.jsx';
import { TimeWarning } from '../components/tests/TimeWarning.jsx';
import { PageStateProvider } from '../hooks/usePageState.jsx';

/** What all pages share. Each of them has its own ExamHeader, with what it needs there. */
export function Layout() {
  return (
    <PageStateProvider>
      <Background />
      <Feedback>
        <Outlet />
      </Feedback>
      <TimeWarning />
      <ScrollRestoration />
    </PageStateProvider>
  );
}

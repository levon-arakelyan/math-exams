import { matchPath, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { Background } from '../components/background/Background.jsx';
import { ExamProgress } from '../components/ExamProgress.jsx';
import { Header } from '../components/Header.jsx';
import { Menu } from '../components/Menu.jsx';
import { SectionLinks } from '../components/SectionLinks.jsx';
import { TimeWarning } from '../components/tests/TimeWarning.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { findExam } from '../config/exams.js';
import { FIGURES_ROUTES } from '../config/figures.js';
import { OWN_HEADER_ROUTES } from '../config/routes.js';
import { PageStateProvider } from '../hooks/usePageState.jsx';

export function Layout() {
  const { pathname } = useLocation();
  const hasOwnHeader = OWN_HEADER_ROUTES.some(
    (route) => findExam(matchPath(route, pathname)?.params.examId)?.startPlace,
  );
  // The address of the admin page also looks like that of an exam.
  const hasFigures = FIGURES_ROUTES.some((route) =>
    findAnyExam(matchPath(route, pathname)?.params.examId),
  );
  return (
    <PageStateProvider>
      {hasFigures && <Background />}
      {!hasOwnHeader && (
        <>
          <Header>
            <Menu />
            <ExamProgress />
          </Header>
          <SectionLinks />
        </>
      )}
      <Outlet />
      <TimeWarning />
      <ScrollRestoration />
    </PageStateProvider>
  );
}

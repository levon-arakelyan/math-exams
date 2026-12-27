import { Outlet, ScrollRestoration } from 'react-router';
import { ExamProgress } from '../components/ExamProgress.jsx';
import { Header } from '../components/Header.jsx';
import { Menu } from '../components/Menu.jsx';
import { SectionLinks } from '../components/SectionLinks.jsx';
import { PageStateProvider } from '../hooks/usePageState.jsx';

export function Layout() {
  return (
    <PageStateProvider>
      <Header>
        <Menu />
        <ExamProgress />
      </Header>
      <SectionLinks />
      <Outlet />
      <ScrollRestoration />
    </PageStateProvider>
  );
}

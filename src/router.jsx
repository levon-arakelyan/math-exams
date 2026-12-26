import { createBrowserRouter } from 'react-router';
import { ROUTES } from './config/routes.js';
import { AtestavorumPage } from './pages/AtestavorumPage.jsx';
import { AtestavorumTestPage } from './pages/AtestavorumTestPage.jsx';
import { ExamPage } from './pages/ExamPage.jsx';
import { ExamTopicPage } from './pages/ExamTopicPage.jsx';
import { Layout } from './pages/Layout.jsx';
import { DefaultPage } from './pages/DefaultPage.jsx';
import { LessonPage } from './pages/LessonPage.jsx';
import { TestPage } from './pages/TestPage.jsx';
import { TestsPage } from './pages/TestsPage.jsx';
import { TopicsPage } from './pages/TopicsPage.jsx';

/** GitHub Pages opens every address through 404.html, a copy of index.html made in deploy.yml. */
export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: ROUTES.TESTS, element: <TestsPage /> },
        { path: ROUTES.TEST, element: <TestPage /> },
        { path: ROUTES.ATESTAVORUM, element: <AtestavorumPage /> },
        { path: ROUTES.ATESTAVORUM_TEST, element: <AtestavorumTestPage /> },
        { path: ROUTES.TOPICS, element: <TopicsPage /> },
        { path: ROUTES.LESSON, element: <LessonPage /> },
        { path: ROUTES.EXAM, element: <ExamPage /> },
        { path: ROUTES.EXAM_TOPIC, element: <ExamTopicPage /> },
        { path: '*', element: <DefaultPage /> },
      ],
    },
  ],
  // The folder of the site, from vite.config.js.
  { basename: import.meta.env.BASE_URL },
);

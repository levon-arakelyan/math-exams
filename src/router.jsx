import { createBrowserRouter } from 'react-router';
import { ATESTAVORUM_ID } from './config/atestavorum.js';
import { MIASNAKAN_ID } from './config/exams.js';
import { OLD_ROUTES, ROUTES } from './config/routes.js';
import { AdminRoute } from './pages/admin/AdminRoute.jsx';
import { AtestavorumPage } from './pages/AtestavorumPage.jsx';
import { AtestavorumTestPage } from './pages/AtestavorumTestPage.jsx';
import { AtestavorumTopicPage } from './pages/AtestavorumTopicPage.jsx';
import { DefaultPage } from './pages/DefaultPage.jsx';
import { ExamHomePage } from './pages/ExamHomePage.jsx';
import { ExamPage } from './pages/ExamPage.jsx';
import { ExamSwitch } from './pages/ExamSwitch.jsx';
import { ExamTopicPage } from './pages/ExamTopicPage.jsx';
import { Layout } from './pages/Layout.jsx';
import { LessonPage } from './pages/LessonPage.jsx';
import { OldAddressPage } from './pages/OldAddressPage.jsx';
import { ShtemaranPage } from './pages/ShtemaranPage.jsx';
import { TestPage } from './pages/TestPage.jsx';
import { TestsPage } from './pages/TestsPage.jsx';
import { TopicLessonPage } from './pages/TopicLessonPage.jsx';
import { TopicsPage } from './pages/TopicsPage.jsx';
import { TopicTreePage } from './pages/TopicTreePage.jsx';

const questionsPages = { [MIASNAKAN_ID]: <ShtemaranPage /> };
const testsPages = { [MIASNAKAN_ID]: <TestsPage />, [ATESTAVORUM_ID]: <AtestavorumPage /> };
const testPages = { [MIASNAKAN_ID]: <TestPage />, [ATESTAVORUM_ID]: <AtestavorumTestPage /> };
const topicsPages = { [MIASNAKAN_ID]: <TopicTreePage /> };
const lessonPages = { [MIASNAKAN_ID]: <TopicLessonPage /> };
const topicQuestionsPages = { [ATESTAVORUM_ID]: <AtestavorumTopicPage /> };

/** GitHub Pages opens every address through 404.html, a copy of index.html made in deploy.yml. */
export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: ROUTES.EXAM, element: <ExamHomePage /> },
        {
          path: ROUTES.QUESTIONS,
          element: <ExamSwitch pages={questionsPages} fallback={<ExamPage />} />,
        },
        {
          path: ROUTES.TOPIC_QUESTIONS,
          element: <ExamSwitch pages={topicQuestionsPages} fallback={<ExamTopicPage />} />,
        },
        { path: ROUTES.TESTS, element: <ExamSwitch pages={testsPages} /> },
        { path: ROUTES.TEST, element: <ExamSwitch pages={testPages} /> },
        {
          path: ROUTES.TOPICS,
          element: <ExamSwitch pages={topicsPages} fallback={<TopicsPage />} />,
        },
        {
          path: ROUTES.LESSON,
          element: <ExamSwitch pages={lessonPages} fallback={<LessonPage />} />,
        },
        // One element for all, so that it stays open while the address changes.
        {
          element: <AdminRoute />,
          children: [ROUTES.ADMIN, ROUTES.ADMIN_EXAM, ROUTES.ADMIN_QUESTIONS, ROUTES.ADMIN_LESSON].map(
            (path) => ({ path, element: null }),
          ),
        },
        ...Object.values(OLD_ROUTES).map((path) => ({ path, element: <OldAddressPage /> })),
        { path: '*', element: <DefaultPage /> },
      ],
    },
  ],
  // The folder of the site, from vite.config.js.
  { basename: import.meta.env.BASE_URL },
);

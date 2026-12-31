import { createBrowserRouter } from 'react-router';
import { ATESTAVORUM_ID, IS_ATESTAVORUM_ON } from './config/atestavorum.js';
import { EXAM_TESTS } from './config/exam-tests.js';
import { MIASNAKAN_ID } from './config/exams.js';
import { OLD_ROUTES, ROUTES } from './config/routes.js';
import { AtestavorumPage } from './pages/AtestavorumPage.jsx';
import { AtestavorumTestPage } from './pages/AtestavorumTestPage.jsx';
import { AtestavorumQuestionsPage, AtestavorumTopicPage } from './pages/AtestavorumTopicPage.jsx';
import { DefaultPage } from './pages/DefaultPage.jsx';
import { ExamPage } from './pages/ExamPage.jsx';
import { ExamStartPage } from './pages/ExamStartPage.jsx';
import { ExamSwitch } from './pages/ExamSwitch.jsx';
import { ExamTestPage } from './pages/ExamTestPage.jsx';
import { ExamTestsPage } from './pages/ExamTestsPage.jsx';
import { ExamTopicPage } from './pages/ExamTopicPage.jsx';
import { LibraryPage } from './pages/LibraryPage.jsx';
import { Layout } from './pages/Layout.jsx';
import { MessagesPage } from './pages/MessagesPage.jsx';
import { NewAtestavorumPage } from './pages/NewAtestavorumPage.jsx';
import { NewExamTestPage } from './pages/NewExamTestPage.jsx';
import { NewTestPage } from './pages/NewTestPage.jsx';
import { OldAddressPage } from './pages/OldAddressPage.jsx';
import { ShtemaranPage } from './pages/ShtemaranPage.jsx';
import { StudentPage } from './pages/StudentPage.jsx';
import { StudentsPage } from './pages/StudentsPage.jsx';
import { TestPage } from './pages/TestPage.jsx';
import { TestsPage } from './pages/TestsPage.jsx';
import { TopicLessonPage } from './pages/TopicLessonPage.jsx';
import { TopicTreePage } from './pages/TopicTreePage.jsx';

/** Its page only if the exam isn't hidden */
const forAtestavorum = (page) => (IS_ATESTAVORUM_ON ? { [ATESTAVORUM_ID]: page } : {});

const questionsPages = {
  [MIASNAKAN_ID]: <ShtemaranPage />,
  ...forAtestavorum(<AtestavorumQuestionsPage />),
};
/** SAT and ACT have the same pages for their tests. */
const forExamTests = (page) =>
  Object.fromEntries(Object.keys(EXAM_TESTS).map((examId) => [examId, page]));
const testsPages = {
  [MIASNAKAN_ID]: <TestsPage />,
  ...forAtestavorum(<AtestavorumPage />),
  ...forExamTests(<ExamTestsPage />),
};
const newTestPages = {
  [MIASNAKAN_ID]: <NewTestPage />,
  ...forAtestavorum(<NewAtestavorumPage />),
  ...forExamTests(<NewExamTestPage />),
};
const testPages = {
  [MIASNAKAN_ID]: <TestPage />,
  ...forAtestavorum(<AtestavorumTestPage />),
  ...forExamTests(<ExamTestPage />),
};
const topicQuestionsPages = forAtestavorum(<AtestavorumTopicPage />);

/** GitHub Pages opens every address through 404.html, a copy of index.html made in deploy.yml. */
export const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: ROUTES.LIBRARY, element: <LibraryPage /> },
        { path: ROUTES.MESSAGES, element: <MessagesPage /> },
        { path: ROUTES.STUDENTS, element: <StudentsPage /> },
        { path: ROUTES.STUDENT, element: <StudentPage /> },
        { path: ROUTES.EXAM, element: <ExamStartPage /> },
        {
          path: ROUTES.QUESTIONS,
          element: <ExamSwitch pages={questionsPages} fallback={<ExamPage />} />,
        },
        {
          path: ROUTES.TOPIC_QUESTIONS,
          element: <ExamSwitch pages={topicQuestionsPages} fallback={<ExamTopicPage />} />,
        },
        { path: ROUTES.TESTS, element: <ExamSwitch pages={testsPages} /> },
        { path: ROUTES.NEW_TEST, element: <ExamSwitch pages={newTestPages} /> },
        { path: ROUTES.TEST, element: <ExamSwitch pages={testPages} /> },
        { path: ROUTES.TOPICS, element: <TopicTreePage /> },
        { path: ROUTES.LESSON, element: <TopicLessonPage /> },
        ...Object.values(OLD_ROUTES).map((path) => ({ path, element: <OldAddressPage /> })),
        { path: '*', element: <DefaultPage /> },
      ],
    },
  ],
  // The folder of the site, from vite.config.js.
  { basename: import.meta.env.BASE_URL },
);

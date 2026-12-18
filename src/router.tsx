import { createHashRouter } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import HomePage from './pages/HomePage';
import BasicsPage from './pages/BasicsPage';
import BasicTopicPage from './pages/BasicTopicPage';
import MissionPage from './pages/MissionPage';
import MissionStagePage from './pages/MissionStagePage';
import MonstersPage from './pages/MonstersPage';
import NotFoundPage from './pages/NotFoundPage';

// 해시 라우터: 정적 호스팅에서 새로고침해도 404가 나지 않습니다.
export const router = createHashRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/basics', element: <BasicsPage /> },
      { path: '/basics/:topicId', element: <BasicTopicPage /> },
      { path: '/mission', element: <MissionPage /> },
      { path: '/mission/:stage', element: <MissionStagePage /> },
      { path: '/monsters', element: <MonstersPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

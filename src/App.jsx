import { useState } from 'react';
import { RouterProvider } from 'react-router/dom';
import { ProgressProvider } from './hooks/useProgress.jsx';
import { PasswordPage } from './pages/PasswordPage.jsx';
import { router } from './router.jsx';

export function App() {
  const [isUnlocked, setIsUnlocked] = useState(false);
  if (!isUnlocked) return <PasswordPage onUnlock={() => setIsUnlocked(true)} />;
  return (
    <ProgressProvider>
      <RouterProvider router={router} />
    </ProgressProvider>
  );
}

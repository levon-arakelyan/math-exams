import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Notice } from '../../components/Notice.jsx';

/** Students don't download the admin page. */
const AdminPage = lazy(() => import('./AdminPage.jsx'));

export function AdminRoute() {
  const { t } = useTranslation();
  return (
    <Suspense
      fallback={
        <div className="layout">
          <Notice>{t('app.loading')}</Notice>
        </div>
      }
    >
      <AdminPage />
    </Suspense>
  );
}

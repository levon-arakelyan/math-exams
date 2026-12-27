import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { Notice } from '../../components/Notice.jsx';
import { ADMIN } from '../../config/admin.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';

/** Students don't download the admin page. */
const AdminPage = lazy(() => import('./AdminPage.jsx'));

export const AdminRoute = () => (
  <LanguageScope language={ADMIN.LANGUAGE}>
    <Suspense fallback={<Loading />}>
      <AdminPage />
    </Suspense>
  </LanguageScope>
);

function Loading() {
  const { t } = useTranslation();
  return (
    <div className="layout" lang={ADMIN.LANGUAGE}>
      <Notice>{t('app.loading')}</Notice>
    </div>
  );
}

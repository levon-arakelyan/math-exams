import { useTranslation } from 'react-i18next';

/** The picture and the name of the site, at the start of every header */
export function SiteBrand() {
  const { t } = useTranslation();
  return (
    <div className="shtemaran-brand">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="34" height="34" />
      <h1>{t('app.name')}</h1>
    </div>
  );
}

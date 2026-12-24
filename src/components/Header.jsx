import { useTranslation } from 'react-i18next';
import { SITE_LANGUAGE } from '../config/constants.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

/** `children` stand to the right of the name. */
export function Header({ children }) {
  return (
    <LanguageScope language={SITE_LANGUAGE}>
      <header className="topbar">
        <Brand />
        {children}
      </header>
    </LanguageScope>
  );
}

function Brand() {
  const { t } = useTranslation();
  return (
    <div className="brand">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="36" height="36" />
      <h1>
        {t('app.name')} <small>{t('app.tagline')}</small>
      </h1>
    </div>
  );
}

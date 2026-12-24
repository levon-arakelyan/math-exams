import { useTranslation } from 'react-i18next';
import { LANGUAGE } from '../../config/constants.js';

/** One button for each language, in its own words. The pressed one is the language of the page. */
export function LanguageSwitch() {
  const { t, i18n } = useTranslation();
  return (
    <div className="language-switch" role="group" aria-label={t('topicList.language')}>
      {Object.values(LANGUAGE).map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-pressed={language === i18n.language}
          onClick={() => i18n.changeLanguage(language)}
        >
          {t(`languageNames.${language}`)}
        </button>
      ))}
    </div>
  );
}

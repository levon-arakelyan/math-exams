import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { LANGUAGE, SITE_LANGUAGE, TOPIC_LANGUAGE } from '../config/constants.js';
import commonEn from './locales/en/common.json';
import topicsEn from './locales/en/topics.json';
import commonHy from './locales/hy/common.json';
import topicsHy from './locales/hy/topics.json';

const TOPICS_NAMESPACE = 'topics';

/** Without browser storage the choice still works, but only until the page is closed. */
function readSavedLanguage() {
  try {
    const saved = localStorage.getItem(TOPIC_LANGUAGE.STORAGE_KEY);
    return Object.values(LANGUAGE).includes(saved) ? saved : TOPIC_LANGUAGE.DEFAULT;
  } catch {
    return TOPIC_LANGUAGE.DEFAULT;
  }
}

/** Its current language is the one of the Topics page. LanguageScope sets those of other pages. */
i18n.use(initReactI18next).init({
  resources: {
    [LANGUAGE.ENGLISH]: { common: commonEn, topics: topicsEn },
    [LANGUAGE.ARMENIAN]: { common: commonHy, topics: topicsHy },
  },
  lng: readSavedLanguage(),
  // The topics of Միասնական have only Armenian names.
  fallbackLng: [SITE_LANGUAGE, LANGUAGE.ARMENIAN],
  defaultNS: 'common',
  // React already protects against HTML in texts.
  interpolation: { escapeValue: false },
});

i18n.on('languageChanged', (language) => {
  try {
    localStorage.setItem(TOPIC_LANGUAGE.STORAGE_KEY, language);
  } catch (error) {
    console.error(error);
  }
});

const translateTopic = (key, language) => i18n.t(key, { ns: TOPICS_NAMESPACE, lng: language });

export const getTopicName = (id, language) => translateTopic(`topics.${id}.name`, language);
export const getTopicSummary = (id, language) => translateTopic(`topics.${id}.summary`, language);
export const getCategoryName = (id, language) => translateTopic(`categories.${id}`, language);

export default i18n;

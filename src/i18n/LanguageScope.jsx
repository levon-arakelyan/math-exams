import { I18nextProvider } from 'react-i18next';
import { LANGUAGE } from '../config/constants.js';
import i18n from './index.js';

/** One i18next per fixed language. They share the texts of the main one. */
const instances = Object.fromEntries(
  Object.values(LANGUAGE).map((language) => [language, i18n.cloneInstance({ lng: language })]),
);

/** Everything inside is in this language, whatever is chosen on the Topics page. */
export function LanguageScope({ language, children }) {
  return <I18nextProvider i18n={instances[language]}>{children}</I18nextProvider>;
}

import { LANGUAGE_NAMES } from '../config/strings.js';
import { el } from './dom.js';

/** One button for each language. The pressed one is the language of the page. */
export const createLanguageSwitch = (current, label, onChange) =>
  el(
    'div',
    { class: 'language-switch', role: 'group', 'aria-label': label },
    Object.entries(LANGUAGE_NAMES).map(([language, name]) =>
      el(
        'button',
        {
          type: 'button',
          lang: language,
          'aria-pressed': String(language === current),
          onclick: () => language !== current && onChange(language),
        },
        name,
      ),
    ),
  );

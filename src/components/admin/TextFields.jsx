import { useTranslation } from 'react-i18next';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { Field } from '../Field.jsx';

/** One line. `value` is a text or undefined. */
export const LineField = ({ label, value, onChange, language, ...rest }) => (
  <Field label={label}>
    <input
      className="input"
      value={value ?? ''}
      lang={language}
      onChange={(event) => onChange(event.target.value)}
      {...rest}
    />
  </Field>
);

/** Several lines. It grows with its text. */
export const TextField = ({ label, value, onChange, language }) => (
  <Field label={label}>
    <textarea
      className="input admin-text"
      value={value ?? ''}
      lang={language}
      onChange={(event) => onChange(event.target.value)}
    />
  </Field>
);

/** Names, and with `hasSummary` also descriptions, of a topic in the languages of its exam. */
export function TextsFields({ languages, texts, onChange, hasSummary }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  return languages.map((language) => {
    const { name, summary } = texts[language] ?? {};
    const options = { language: common(`languageNames.${language}`) };
    const change = (changes) =>
      onChange({ ...texts, [language]: { ...(hasSummary && { summary: '' }), ...texts[language], ...changes } });
    return (
      <div key={language} className="admin-fields">
        <LineField
          label={t('form.name', options)}
          value={name}
          language={language}
          required
          onChange={(value) => change({ name: value })}
        />
        {hasSummary && (
          <LineField
            label={t('form.summary', options)}
            value={summary}
            language={language}
            required
            onChange={(value) => change({ summary: value })}
          />
        )}
      </div>
    );
  });
}

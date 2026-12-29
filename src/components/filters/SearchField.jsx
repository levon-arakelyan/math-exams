import { useTranslation } from 'react-i18next';
import { Field } from '../Field.jsx';

export function SearchField({ value, onChange }) {
  const { t } = useTranslation();
  return (
    <Field label={t('filters.search')}>
      <input
        type="search"
        className="input"
        placeholder={t('filters.searchPlaceholder')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

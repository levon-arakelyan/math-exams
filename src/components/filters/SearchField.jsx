import { useTranslation } from 'react-i18next';
import { MAX_SEARCH_LENGTH } from '../../config/constants.js';
import { Field } from '../Field.jsx';

export function SearchField({ value, onChange }) {
  const { t } = useTranslation();
  return (
    <Field label={t('filters.search')}>
      <input
        type="search"
        className="input"
        maxLength={MAX_SEARCH_LENGTH}
        placeholder={t('filters.searchPlaceholder')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

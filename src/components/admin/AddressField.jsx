import { useTranslation } from 'react-i18next';
import { ADMIN } from '../../config/admin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { Field } from '../Field.jsx';

/** The ID of a new subtopic. The browser doesn't let the form go while it is wrong. */
export function AddressField({ value, onChange, taken }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const check = (input) => {
    if (input) input.setCustomValidity(input.value in taken ? t('form.addressTaken') : '');
  };
  return (
    <Field label={t('form.address')}>
      <input
        ref={check}
        className="input"
        value={value}
        required
        pattern={ADMIN.ID_PATTERN}
        title={t('form.addressHint')}
        onChange={(event) => {
          check(event.target);
          onChange(event.target.value);
        }}
      />
      <span className="hint">{t('form.addressHint')}</span>
    </Field>
  );
}

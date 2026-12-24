import { useTranslation } from 'react-i18next';
import { toggleValues } from '../../services/filters.js';

/** `namesKey` is the part of the translations with the names of the `ids`. */
export function ChipGroup({ title, namesKey, ids, chosen, onChange }) {
  const { t } = useTranslation();
  return (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      <div className="chips">
        {ids.map((id) => (
          <label key={id} className="chip">
            <input
              type="checkbox"
              checked={chosen.includes(id)}
              onChange={(event) => onChange(toggleValues(chosen, [id], event.target.checked))}
            />
            <span>{t(`${namesKey}.${id}`)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

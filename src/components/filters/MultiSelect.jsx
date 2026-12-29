import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { toggleValues } from '../../services/filters.js';

/**
 * A field that looks like a Select, but several of its `items` can be chosen. None means all of
 * them. The browser closes the list when something else is pressed.
 */
export function MultiSelect({ label, items, chosen, onChange }) {
  const { t } = useTranslation();
  const id = useId();
  const names = items.filter((item) => chosen.includes(item.id)).map(({ name }) => name);
  const text = names.join(', ') || t('filters.all');
  return (
    <div className="field multi-select">
      <span id={`${id}-label`} className="field-label">
        {label}
      </span>
      <button
        type="button"
        className="input"
        popoverTarget={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-text`}
        title={text}
      >
        <span id={`${id}-text`}>{text}</span>
        <FontAwesomeIcon icon={ICONS.OPEN} />
      </button>
      <div
        id={`${id}-list`}
        popover="auto"
        className="multi-select-list"
        role="group"
        aria-labelledby={`${id}-label`}
      >
        {items.map((item) => (
          <label key={item.id}>
            <input
              type="checkbox"
              checked={chosen.includes(item.id)}
              onChange={(event) => onChange(toggleValues(chosen, [item.id], event.target.checked))}
            />
            {item.name}
          </label>
        ))}
      </div>
    </div>
  );
}

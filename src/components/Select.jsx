/**
 * A dropdown for one of the items, or for all of them, which is the empty value. A chosen text
 * that is longer than the dropdown is cut off, or continues on the next line with `isWrapping`.
 * `label` is only for screen readers, when there is no text next to it.
 */
export function Select({
  label,
  value,
  allLabel,
  items,
  onChange,
  isWrapping = false,
  isDisabled = false,
}) {
  const select = (
    <select
      className="input"
      aria-label={label}
      value={value}
      disabled={isDisabled}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{allLabel}</option>
      {items.map(({ id, name }) => (
        <option key={id} value={id}>
          {name}
        </option>
      ))}
    </select>
  );
  if (!isWrapping) return select;
  return (
    <span className="wrapping-select">
      {select}
      <span className="wrapping-text" aria-hidden="true">
        {items.find(({ id }) => id === value)?.name ?? allLabel}
      </span>
    </span>
  );
}

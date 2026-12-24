import { toggleValues } from '../../services/filters.js';

/** A domain with its skills. A domain without a name shows only its skills. */
export function DomainGroup({ domain, counts, chosen, onChange }) {
  const ids = domain.skills.map(({ id }) => id);
  const chosenCount = ids.filter((id) => chosen.includes(id)).length;
  const countOf = (id) => counts[id] ?? 0;
  const skills = domain.skills.map(({ id, name }) => (
    <CheckRow
      key={id}
      name={name}
      count={countOf(id)}
      isChecked={chosen.includes(id)}
      onToggle={(isOn) => onChange(toggleValues(chosen, [id], isOn))}
    />
  ));
  if (!domain.name) return <div className="domain">{skills}</div>;
  return (
    <div className="domain">
      <CheckRow
        className="is-domain"
        name={domain.name}
        count={ids.reduce((sum, id) => sum + countOf(id), 0)}
        isChecked={chosenCount === ids.length}
        isPartlyChecked={chosenCount > 0 && chosenCount < ids.length}
        onToggle={(isOn) => onChange(toggleValues(chosen, ids, isOn))}
      />
      <div className="skills">{skills}</div>
    </div>
  );
}

function CheckRow({ className = '', name, count, isChecked, isPartlyChecked = false, onToggle }) {
  // HTML has no attribute for this state.
  const setPartlyChecked = (input) => {
    if (input) input.indeterminate = isPartlyChecked;
  };
  return (
    <label className={`check-row ${className}`}>
      <input
        ref={setPartlyChecked}
        type="checkbox"
        checked={isChecked}
        onChange={(event) => onToggle(event.target.checked)}
      />
      <span>{name}</span>
      <span className="count">{count}</span>
    </label>
  );
}

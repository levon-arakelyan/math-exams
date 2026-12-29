/** Buttons of which one is pressed: `views` are { id, name }. */
export function ViewSwitch({ label, views, value, onChange }) {
  return (
    <div className="view-switch" role="group" aria-label={label}>
      {views.map(({ id, name }) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

import { useRef } from 'react';
import { useTranslation } from 'react-i18next';

/** The field on the blackboard for a text or the name of a point. `place` is [left, top]. */
export function TextEditor({ initial, place: [left, top], onSave, onCancel }) {
  const { t } = useTranslation();
  const isDone = useRef(false);

  // Removing the field also takes the focus away from it.
  const finish = (action) => {
    if (isDone.current) return;
    isDone.current = true;
    action();
  };

  const onKeyDown = (event) => {
    event.stopPropagation();
    if (event.key === 'Enter') event.currentTarget.blur();
    if (event.key === 'Escape') finish(onCancel);
  };

  return (
    <input
      autoFocus
      className="blackboard-text"
      style={{ left, top }}
      aria-label={t('blackboard.tools.text')}
      defaultValue={initial}
      onKeyDown={onKeyDown}
      onBlur={({ target }) => finish(() => onSave(target.value.trim()))}
    />
  );
}

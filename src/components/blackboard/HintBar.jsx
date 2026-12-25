import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TOOL, TOOL_STEPS } from '../../config/blackboard.js';

/**
 * What to do with the tool, and the field for its value if it needs one. `onDraw` draws a function
 * and returns if it could be read. With `isMissed`, the chosen figures don't cross.
 */
export function HintBar({ tool, value, isMissed, onChange, onDraw }) {
  const { t } = useTranslation();
  const [isWrong, setIsWrong] = useState(false);
  const input = TOOL_STEPS[tool]?.input;
  const { initial: _, ...attributes } = input ?? {};
  const label = t(`blackboard.inputs.${tool}`, '');

  const submit = (event) => {
    event.preventDefault();
    if (tool === TOOL.FUNCTION) setIsWrong(!onDraw());
  };

  return (
    <form className="blackboard-hint" onSubmit={submit}>
      <span>{t(`blackboard.hints.${tool}`)}</span>
      {input && (
        <label>
          {label}
          <input
            {...attributes}
            required
            className="blackboard-input"
            aria-invalid={isWrong}
            value={value}
            onChange={(event) => {
              setIsWrong(false);
              onChange(event.target.value);
            }}
          />
        </label>
      )}
      {tool === TOOL.FUNCTION && (
        <button type="submit" className="button">
          {t('blackboard.draw')}
        </button>
      )}
      {isWrong && <span role="alert">{t('blackboard.wrongFunction')}</span>}
      {isMissed && <span role="alert">{t('blackboard.noIntersection')}</span>}
    </form>
  );
}

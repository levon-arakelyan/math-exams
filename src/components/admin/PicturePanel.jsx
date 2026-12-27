import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AXES_SHOWN } from '../../config/blackboard.js';
import { PICTURE } from '../../config/picture.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { getFrameSize } from '../../services/blackboard/frame.js';
import { Field } from '../Field.jsx';

const FRAME_FIELDS = ['left', 'right', 'bottom', 'top', 'width'];
const { WIDTH, HEIGHT } = PICTURE;

const toFrame = (texts) =>
  Object.fromEntries(
    FRAME_FIELDS.map((name) => [name, texts[name].trim() === '' ? NaN : Number(texts[name])]),
  );

function isPossible(frame) {
  const { width, height } = getFrameSize(frame);
  return (
    frame.left < frame.right &&
    frame.bottom < frame.top &&
    width >= WIDTH.MIN &&
    width <= WIDTH.MAX &&
    height >= HEIGHT.MIN &&
    height <= HEIGHT.MAX
  );
}

/** What the picture shows: its part of the board and the axes. `settings` is as in NEW_DRAWING. */
export function PicturePanel({ settings, hasError, onChange }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  /** What is typed, which isn't always a possible frame */
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(FRAME_FIELDS.map((name) => [name, String(settings.frame[name])])),
  );
  const typed = toFrame(texts);
  const size = getFrameSize(typed);

  const changeText = (name, text) => {
    const changed = { ...texts, [name]: text };
    setTexts(changed);
    const frame = toFrame(changed);
    if (isPossible(frame)) onChange({ frame });
  };

  return (
    <div className="picture-panel">
      <p>{t('drawing.frame')}</p>
      <div className="picture-frame">
        {FRAME_FIELDS.map((name) => (
          <Field key={name} label={t(`drawing.${name}`)}>
            <input
              type="number"
              step="any"
              className="blackboard-input"
              value={texts[name]}
              onChange={(event) => changeText(name, event.target.value)}
            />
          </Field>
        ))}
      </div>
      {isPossible(typed) ? (
        <p className="hint">{t('drawing.size', size)}</p>
      ) : (
        <p role="alert">
          {t('drawing.wrongFrame', {
            minWidth: WIDTH.MIN,
            maxWidth: WIDTH.MAX,
            minHeight: HEIGHT.MIN,
            maxHeight: HEIGHT.MAX,
            height: Number.isFinite(size.height) ? size.height : '–',
          })}
        </p>
      )}
      <Field label={t('drawing.axes')}>
        <select
          className="input"
          value={settings.axes}
          onChange={(event) => onChange({ axes: event.target.value })}
        >
          {Object.values(AXES_SHOWN).map((axes) => (
            <option key={axes} value={axes}>
              {t(`drawing.axesShown.${axes}`)}
            </option>
          ))}
        </select>
      </Field>
      {settings.axes === AXES_SHOWN.BOTH && (
        <label className="picture-lines">
          <input
            type="checkbox"
            checked={settings.hasLines}
            onChange={(event) => onChange({ hasLines: event.target.checked })}
          />
          {t('drawing.lines')}
        </label>
      )}
      {hasError && <p role="alert">{t('drawing.saveError')}</p>}
    </div>
  );
}

import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ADMIN } from '../../config/admin.js';
import { PICTURE_TYPES } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { PICTURE } from '../../config/picture.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { readDrawing } from '../../services/drawing-file.js';
import { addPicture } from '../../storage/admin-store.js';
import { pictureLoader } from '../../storage/bank.js';
import { Field } from '../Field.jsx';
import { Markup } from '../Markup.jsx';
import { Notice } from '../Notice.jsx';
import { IconButton } from './IconButton.jsx';
import { LineField } from './TextFields.jsx';

/** Drawing needs a large package, so it is downloaded when somebody draws. */
const PictureEditor = lazy(() => import('./PictureEditor.jsx'));

/** Its size in pixels as the page should show it. */
async function readSize(file) {
  const image = new Image();
  const url = URL.createObjectURL(file);
  image.src = url;
  try {
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  const { naturalWidth, naturalHeight } = image;
  if (!naturalWidth || !naturalHeight) throw new Error('The picture has no size');
  const scale = Math.min(1, ADMIN.MAX_PICTURE_WIDTH / naturalWidth);
  return { width: Math.round(naturalWidth * scale), height: Math.round(naturalHeight * scale) };
}

const getFreeName = (figures, name) => {
  if (!(name in figures)) return name;
  let number = 2;
  while (`${name}-${number}` in figures) number += 1;
  return `${name}-${number}`;
};

/** Keeps a file until it is published. New ones get new names, so old ones are never shown instead. */
function storePicture(topicId, bytes, extension) {
  const src = `${ADMIN.PICTURES_DIR}/${topicId}/${crypto.randomUUID()}.${extension}`;
  addPicture(src, bytes, PICTURE_TYPES[extension]);
  return src;
}

const loadDrawing = async (src) =>
  readDrawing(await (await fetch(await pictureLoader.load(src))).text());

/**
 * The pictures of a lesson. `copies` are the same lesson in other languages: { language, figures },
 * and `onCopy` gets the language and the name of the picture that should also be there. `onRename`
 * gets the old and the new name, and has to change them in all languages.
 */
export function PictureList({ topicId, language, figures, copies, onChange, onCopy, onRename }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  /** The key of a text, or null */
  const [error, setError] = useState(null);
  /** The picture that is drawn now: { name, drawing }, without a drawing if it is new */
  const [editing, setEditing] = useState(null);

  const add = async ({ target }) => {
    const [file] = target.files;
    target.value = '';
    if (!file) return;
    try {
      const extension = file.name.split('.').at(-1).toLowerCase();
      if (!PICTURE_TYPES[extension]) throw new Error(`Unknown type of picture: ${file.name}`);
      const size = await readSize(file);
      const plainName = file.name.slice(0, -extension.length - 1).replace(ADMIN.PICTURE_NAME, '-');
      const name = getFreeName(figures, plainName);
      const src = storePicture(topicId, new Uint8Array(await file.arrayBuffer()), extension);
      onChange({ ...figures, [name]: { src, ...size, alt: '' } });
      setError(null);
    } catch (reason) {
      console.error(reason);
      setError('pictureError');
    }
  };

  const edit = async (name) => {
    try {
      setEditing({ name, drawing: await loadDrawing(figures[name].src) });
      setError(null);
    } catch (reason) {
      console.error(reason);
      setError('drawingError');
    }
  };

  const saveDrawing = ({ bytes, ...size }) => {
    const { name } = editing;
    const src = storePicture(topicId, bytes, PICTURE.EXTENSION);
    onChange({ ...figures, [name]: { alt: '', ...figures[name], ...size, src, isDrawn: true } });
    setEditing(null);
  };

  const isTaken = (name) =>
    [figures, ...copies.map((copy) => copy.figures)].some((all) => Object.hasOwn(all, name));

  const remove = (name) => {
    const { [name]: _removed, ...others } = figures;
    onChange(others);
  };

  return (
    <div className="admin-parts">
      {Object.entries(figures).map(([name, figure]) => (
        <div key={name} className="admin-part">
          <div className="admin-part-head">
            <code>{`![${name}]`}</code>
            {copies.map((copy) => (
              <button
                key={copy.language}
                type="button"
                className="link-button"
                disabled={copy.figures[name]?.src === figure.src}
                onClick={() => onCopy(copy.language, name)}
              >
                {t('lesson.copyPicture', { language: common(`languageNames.${copy.language}`) })}
              </button>
            ))}
            {figure.isDrawn && (
              <IconButton icon={ICONS.EDIT} label={t('lesson.editDrawing')} onClick={() => edit(name)} />
            )}
            <IconButton icon={ICONS.CLEAR} label={t('lesson.remove')} onClick={() => remove(name)} />
          </div>
          <Markup source={`![${name}]`} figures={figures} />
          <NameField name={name} isTaken={isTaken} onRename={(changed) => onRename(name, changed)} />
          <LineField
            label={t('lesson.pictureName')}
            value={figure.alt}
            language={language}
            onChange={(alt) => onChange({ ...figures, [name]: { ...figure, alt } })}
          />
        </div>
      ))}
      <div className="admin-actions">
        <button
          type="button"
          className="button"
          onClick={() => setEditing({ name: getFreeName(figures, PICTURE.NAME) })}
        >
          {t('lesson.draw')}
        </button>
        <label className="button admin-file">
          {t('lesson.addPicture')}
          <input type="file" accept={Object.values(PICTURE_TYPES).join(',')} onChange={add} />
        </label>
      </div>
      <p className="hint">{t('lesson.pictureHint', { code: '![name]' })}</p>
      {error && <Notice isError>{t(`lesson.${error}`)}</Notice>}
      {editing && (
        <Suspense fallback={<Notice>{common('app.loading')}</Notice>}>
          <PictureEditor drawing={editing.drawing} onSave={saveDrawing} onClose={() => setEditing(null)} />
        </Suspense>
      )}
    </div>
  );
}

/** The name in the texts. It changes when the field is left, because it must be right as a whole. */
function NameField({ name, isTaken, onRename }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  /** The key of a text, or null */
  const [error, setError] = useState(null);

  const finish = ({ target }) => {
    const changed = target.value.trim();
    // A wrong name isn't kept, so the field always shows the real one.
    target.value = name;
    if (changed === name) return;
    if (!changed || changed.search(ADMIN.PICTURE_NAME) !== -1) setError('nameWrong');
    else if (isTaken(changed)) setError('nameTaken');
    else onRename(changed);
  };

  return (
    <div className="admin-fields">
      <Field label={t('lesson.nameInText')}>
        <input
          className="input"
          defaultValue={name}
          autoComplete="off"
          spellCheck={false}
          onChange={() => setError(null)}
          onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
          onBlur={finish}
        />
      </Field>
      {error && <p className="admin-error" role="alert">{t(`lesson.${error}`)}</p>}
    </div>
  );
}

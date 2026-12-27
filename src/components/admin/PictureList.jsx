import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ADMIN } from '../../config/admin.js';
import { PICTURE_TYPES } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { addPicture } from '../../storage/admin-store.js';
import { Markup } from '../Markup.jsx';
import { Notice } from '../Notice.jsx';
import { IconButton } from './IconButton.jsx';
import { LineField } from './TextFields.jsx';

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

/** The pictures of a lesson. New files get new names, so old ones are never shown instead of them. */
export function PictureList({ topicId, language, figures, onChange }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const [hasError, setHasError] = useState(false);

  const add = async ({ target }) => {
    const [file] = target.files;
    target.value = '';
    if (!file) return;
    try {
      const extension = file.name.split('.').at(-1).toLowerCase();
      const type = PICTURE_TYPES[extension];
      if (!type) throw new Error(`Unknown type of picture: ${file.name}`);
      const size = await readSize(file);
      const plainName = file.name.slice(0, -extension.length - 1).replace(ADMIN.PICTURE_NAME, '-');
      const name = getFreeName(figures, plainName);
      const src = `${ADMIN.PICTURES_DIR}/${topicId}/${crypto.randomUUID()}.${extension}`;
      addPicture(src, new Uint8Array(await file.arrayBuffer()), type);
      onChange({ ...figures, [name]: { src, ...size, alt: '' } });
      setHasError(false);
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  };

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
            <IconButton icon={ICONS.CLEAR} label={t('lesson.remove')} onClick={() => remove(name)} />
          </div>
          <Markup source={`![${name}]`} figures={figures} />
          <LineField
            label={t('lesson.pictureName')}
            value={figure.alt}
            language={language}
            onChange={(alt) => onChange({ ...figures, [name]: { ...figure, alt } })}
          />
        </div>
      ))}
      <label className="button admin-file">
        {t('lesson.addPicture')}
        <input type="file" accept={Object.values(PICTURE_TYPES).join(',')} onChange={add} />
      </label>
      <p className="hint">{t('lesson.pictureHint', { code: '![name]' })}</p>
      {hasError && <Notice isError>{t('lesson.pictureError')}</Notice>}
    </div>
  );
}

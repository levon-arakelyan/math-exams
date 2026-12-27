import { useTranslation } from 'react-i18next';
import { findAnyExam } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { moveItem } from '../../services/admin/edits.js';
import { IconButton } from './IconButton.jsx';
import { MoveButtons } from './StructureEditor.jsx';

/**
 * A list of parts of a lesson that can be added, moved and deleted. `children` draws one part from
 * (part, change, index), where `change` takes the changed fields. Parts of a lesson that several
 * exams share can be shown only in some of them: `examIds` are these exams, if there is a choice.
 */
export function PartList({ parts, onChange, create, addText, examIds = [], getTitle, children }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  return (
    <div className="admin-parts">
      {parts.map((part, i) => (
        <div key={i} className="admin-part">
          <div className="admin-part-head">
            <strong>{getTitle?.(i) ?? i + 1}</strong>
            {examIds.length > 1 && (
              <ExamChoice
                part={part}
                examIds={examIds}
                onChange={(changed) => onChange(parts.with(i, changed))}
              />
            )}
            <MoveButtons index={i} length={parts.length} onMove={(step) => onChange(moveItem(parts, i, step))} />
            <IconButton icon={ICONS.CLEAR} label={t('lesson.remove')} onClick={() => onChange(parts.toSpliced(i, 1))} />
          </div>
          {children(part, (changes) => onChange(parts.with(i, { ...part, ...changes })), i)}
        </div>
      ))}
      <button type="button" className="link-button" onClick={() => onChange([...parts, create()])}>
        {addText}
      </button>
    </div>
  );
}

/** Without a list of exams, a part is shown in all of them. */
function ExamChoice({ part, examIds, onChange }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const shown = examIds.filter((id) => !part.exams || part.exams.includes(id));
  const toggle = (id, isShown) => {
    const { exams: _exams, ...others } = part;
    const changed = examIds.filter((examId) => (examId === id ? isShown : shown.includes(examId)));
    onChange(changed.length === examIds.length ? others : { ...others, exams: changed });
  };
  return (
    <span className="admin-exams" role="group" aria-label={t('lesson.shownIn')}>
      {t('lesson.shownIn')}
      {examIds.map((id) => (
        <label key={id}>
          <input
            type="checkbox"
            checked={shown.includes(id)}
            disabled={shown.length === 1 && shown[0] === id}
            onChange={(event) => toggle(id, event.target.checked)}
          />
          {findAnyExam(id).name}
        </label>
      ))}
    </span>
  );
}

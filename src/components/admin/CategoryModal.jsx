import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import {
  addCategory,
  getExamsOfCategory,
  separateCategory,
  setCategoryNames,
} from '../../services/admin/edits.js';
import { getExamLanguages } from '../../services/admin/documents.js';
import { changeDraft } from '../../storage/admin-store.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { Modal } from '../Modal.jsx';
import { getExamNames } from './getExamNames.js';
import { TextsFields } from './TextFields.jsx';

/** Creates a topic, or renames `category`. */
export function CategoryModal({ exam, category, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { draft } = useAdmin();
  const names = draft.structure.categories[category] ?? {};
  const [texts, setTexts] = useState(() =>
    Object.fromEntries(Object.entries(names).map(([language, name]) => [language, { name }])),
  );
  const [isOnlyHere, setIsOnlyHere] = useState(false);
  const others = category ? getExamsOfCategory(draft, category).filter((id) => id !== exam.id) : [];

  const save = () => {
    const changed = Object.fromEntries(
      Object.entries(texts).map(([language, { name }]) => [language, name.trim()]),
    );
    changeDraft((documents) => {
      if (!category) return addCategory(documents, exam.id, changed);
      if (isOnlyHere) return separateCategory(documents, exam.id, category, changed);
      return setCategoryNames(documents, category, changed);
    });
  };

  return (
    <Modal
      title={t(category ? 'structure.editCategory' : 'structure.addCategory')}
      submitText={t(category ? 'form.save' : 'form.add')}
      hasCancel
      onSubmit={save}
      onClose={onClose}
    >
      <TextsFields languages={getExamLanguages(exam.id)} texts={texts} onChange={setTexts} />
      {others.length > 0 && (
        <fieldset className="admin-choice">
          <legend>{t('form.whichExams', { exams: getExamNames(others) })}</legend>
          {[false, true].map((value) => (
            <label key={String(value)}>
              <input
                type="radio"
                name="scope"
                checked={isOnlyHere === value}
                onChange={() => setIsOnlyHere(value)}
              />
              {t(value ? 'form.onlyHere' : 'form.everywhere', { exam: exam.name })}
            </label>
          ))}
        </fieldset>
      )}
    </Modal>
  );
}

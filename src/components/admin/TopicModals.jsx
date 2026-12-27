import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { ROUTES } from '../../config/routes.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { getExamLanguages } from '../../services/admin/documents.js';
import {
  addTopic,
  getExamsOfTopic,
  hasTopic,
  removeTopic,
  separateTopic,
  showTopic,
} from '../../services/admin/edits.js';
import { pickText } from '../../services/topic-structure.js';
import { changeDraft } from '../../storage/admin-store.js';
import { Field } from '../Field.jsx';
import { Modal } from '../Modal.jsx';
import { AddressField } from './AddressField.jsx';
import { getExamNames } from './getExamNames.js';
import { TextsFields } from './TextFields.jsx';

/** Creates a subtopic with an empty lesson and opens the lesson. */
export function NewTopicModal({ exam, category, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const navigate = useNavigate();
  const { draft } = useAdmin();
  const [texts, setTexts] = useState({});
  const [id, setId] = useState('');
  const add = () => {
    changeDraft((documents) => addTopic(documents, exam.id, category, id, texts));
    navigate(generatePath(ROUTES.ADMIN_LESSON, { adminExamId: exam.id, topicId: id }));
  };
  return (
    <Modal title={t('structure.addTopic')} submitText={t('form.add')} hasCancel onSubmit={add} onClose={onClose}>
      <TextsFields languages={getExamLanguages(exam.id)} texts={texts} onChange={setTexts} hasSummary />
      <AddressField value={id} onChange={setId} taken={draft.structure.topics} />
    </Modal>
  );
}

/** Shows a subtopic of another exam in this one. Only those with lessons in its languages. */
export function ExistingTopicModal({ exam, category, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { structure, lessons } = useAdmin().draft;
  const [id, setId] = useState('');
  const languages = getExamLanguages(exam.id);
  const choices = Object.keys(structure.topics)
    .filter((topic) => !hasTopic(structure.exams[exam.id], topic))
    .filter((topic) => languages.every((language) => lessons[language][topic]))
    .map((topic) => ({ id: topic, name: pickText(structure.topics[topic].texts, exam.language)?.name }))
    .sort((a, b) => a.name.localeCompare(b.name, exam.language));
  return (
    <Modal
      title={t('structure.addExisting')}
      submitText={t('form.add')}
      hasCancel
      onSubmit={() => changeDraft((documents) => showTopic(documents, exam.id, category, id))}
      onClose={onClose}
    >
      <Field label={t('form.existing')}>
        <select className="input" value={id} required onChange={(event) => setId(event.target.value)}>
          <option value="">{t('form.choose')}</option>
          {choices.map((choice) => (
            <option key={choice.id} value={choice.id}>
              {choice.name}
            </option>
          ))}
        </select>
      </Field>
    </Modal>
  );
}

/** Removes a subtopic. Its questions have to be moved first, so that none is left without one. */
export function RemoveTopicModal({ exam, id, count, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const navigate = useNavigate();
  const { draft } = useAdmin();
  const name = pickText(draft.structure.topics[id]?.texts, exam.language)?.name ?? id;
  const others = getExamsOfTopic(draft, id).filter((examId) => examId !== exam.id);

  if (count > 0) {
    const show = () =>
      navigate(`${generatePath(ROUTES.ADMIN_QUESTIONS, { adminExamId: exam.id })}?topic=${id}`);
    return (
      <Modal
        title={t('remove.blockedTitle', { name })}
        submitText={t('remove.goToQuestions')}
        hasCancel
        onSubmit={show}
        onClose={onClose}
      >
        <p>{t('remove.blocked', { count })}</p>
      </Modal>
    );
  }
  return (
    <Modal
      title={t('remove.title', { name })}
      submitText={t('remove.submit')}
      hasCancel
      onSubmit={() => changeDraft((documents) => removeTopic(documents, exam.id, id))}
      onClose={onClose}
    >
      <p>
        {others.length > 0
          ? t('remove.shared', { exam: exam.name, exams: getExamNames(others) })
          : t('remove.last')}
      </p>
    </Modal>
  );
}

/** Gives the exam its own copy of a shared lesson. */
export function SeparateTopicModal({ exam, id, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const navigate = useNavigate();
  const { draft } = useAdmin();
  const [newId, setNewId] = useState(`${exam.id}-${id}`);
  const separate = () => {
    changeDraft((documents, questions) => separateTopic(documents, questions, exam.id, id, newId));
    navigate(generatePath(ROUTES.ADMIN_LESSON, { adminExamId: exam.id, topicId: newId }), { replace: true });
  };
  return (
    <Modal
      title={t('lesson.separateTitle', { exam: exam.name })}
      submitText={t('form.add')}
      hasCancel
      onSubmit={separate}
      onClose={onClose}
    >
      <p>{t('lesson.separateHint', { exam: exam.name })}</p>
      <AddressField value={newId} onChange={setNewId} taken={draft.structure.topics} />
    </Modal>
  );
}

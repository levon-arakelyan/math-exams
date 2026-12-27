import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { TOPIC_SORT } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { getExamLanguages } from '../../services/admin/documents.js';
import {
  getExamsOfTopic,
  getQuestionTopics,
  moveCategory,
  moveTopic,
  moveTopicTo,
  removeCategory,
} from '../../services/admin/edits.js';
import { pickText } from '../../services/topic-structure.js';
import { changeDraft } from '../../storage/admin-store.js';
import { CategoryModal } from './CategoryModal.jsx';
import { getExamNames } from './getExamNames.js';
import { IconButton } from './IconButton.jsx';
import { ExistingTopicModal, NewTopicModal, RemoveTopicModal } from './TopicModals.jsx';

const MODAL = {
  CATEGORY: CategoryModal,
  NEW_TOPIC: NewTopicModal,
  EXISTING_TOPIC: ExistingTopicModal,
  REMOVE_TOPIC: RemoveTopicModal,
};

/** The topics of an exam with their subtopics. */
export function StructureEditor({ exam }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { draft, questions } = useAdmin();
  const groups = draft.structure.exams[exam.id];
  /** The open window: { Window, props }, or null. */
  const [modal, setModal] = useState(null);
  const open = (Window, props) => setModal({ Window, props });

  const counts = useMemo(() => {
    const byTopic = {};
    for (const question of questions.filter(({ examId }) => examId === exam.id)) {
      for (const id of getQuestionTopics(draft, question)) byTopic[id] = (byTopic[id] ?? 0) + 1;
    }
    return byTopic;
  }, [draft, questions, exam]);

  return (
    <>
      {exam.topicSort !== TOPIC_SORT.LEARNING_ORDER && (
        <p className="hint">{t('structure.sortedByName')}</p>
      )}
      {groups.map(({ category, topics }, i) => (
        <section key={category} className="admin-group">
          <header className="admin-group-head">
            <div>
              <h3 lang={exam.language}>
                {pickText(draft.structure.categories[category], exam.language) ?? category}
              </h3>
              <OtherNames exam={exam} getName={(language) => draft.structure.categories[category]?.[language]} />
            </div>
            <MoveButtons
              index={i}
              length={groups.length}
              onMove={(step) => changeDraft((documents) => moveCategory(documents, exam.id, i, step))}
            />
            <IconButton
              icon={ICONS.EDIT}
              label={t('structure.editCategory')}
              onClick={() => open(MODAL.CATEGORY, { category })}
            />
            <IconButton
              icon={ICONS.CLEAR}
              label={t(topics.length > 0 ? 'structure.removeCategoryHint' : 'structure.removeCategory')}
              isDisabled={topics.length > 0}
              onClick={() => changeDraft((documents) => removeCategory(documents, exam.id, category))}
            />
          </header>
          {topics.length === 0 && <p className="hint">{t('structure.empty')}</p>}
          <ol className="admin-topics">
            {topics.map((id, position) => (
              <TopicRow
                key={id}
                exam={exam}
                id={id}
                category={category}
                position={position}
                length={topics.length}
                count={counts[id] ?? 0}
                onRemove={() => open(MODAL.REMOVE_TOPIC, { id, count: counts[id] ?? 0 })}
              />
            ))}
          </ol>
          <div className="admin-actions">
            <button type="button" className="link-button" onClick={() => open(MODAL.NEW_TOPIC, { category })}>
              {t('structure.addTopic')}
            </button>
            <button type="button" className="link-button" onClick={() => open(MODAL.EXISTING_TOPIC, { category })}>
              {t('structure.addExisting')}
            </button>
          </div>
        </section>
      ))}
      <div>
        <button type="button" className="button" onClick={() => open(MODAL.CATEGORY, {})}>
          <FontAwesomeIcon icon={ICONS.ADD} /> {t('structure.addCategory')}
        </button>
      </div>
      {modal && <modal.Window exam={exam} {...modal.props} onClose={() => setModal(null)} />}
    </>
  );
}

function TopicRow({ exam, id, category, position, length, count, onRemove }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { draft } = useAdmin();
  const { structure } = draft;
  const others = getExamsOfTopic(draft, id).filter((examId) => examId !== exam.id);
  return (
    <li>
      <span className="admin-topic-name">
        <Link
          lang={exam.language}
          to={generatePath(ROUTES.ADMIN_LESSON, { adminExamId: exam.id, topicId: id })}
        >
          {pickText(structure.topics[id]?.texts, exam.language)?.name || id}
        </Link>
        <OtherNames exam={exam} getName={(language) => structure.topics[id]?.texts?.[language]?.name} />
        {others.length > 0 && (
          <span className="hint">{t('structure.sharedWith', { exams: getExamNames(others) })}</span>
        )}
      </span>
      <Link to={`${generatePath(ROUTES.ADMIN_QUESTIONS, { adminExamId: exam.id })}?topic=${id}`}>
        {t('structure.questions', { count })}
      </Link>
      <select
        className="input"
        aria-label={t('structure.moveTo')}
        value=""
        onChange={({ target }) =>
          changeDraft((documents) => moveTopicTo(documents, exam.id, id, target.value))
        }
      >
        <option value="">{t('structure.moveTo')}</option>
        {structure.exams[exam.id]
          .filter((group) => group.category !== category)
          .map((group) => (
            <option key={group.category} value={group.category}>
              {pickText(structure.categories[group.category], exam.language)}
            </option>
          ))}
      </select>
      <MoveButtons
        index={position}
        length={length}
        onMove={(step) => changeDraft((documents) => moveTopic(documents, exam.id, category, position, step))}
      />
      <IconButton icon={ICONS.CLEAR} label={t('structure.removeTopic')} onClick={onRemove} />
    </li>
  );
}

/** The same name in the other languages of the exam. */
const OtherNames = ({ exam, getName }) =>
  getExamLanguages(exam.id)
    .filter((language) => language !== exam.language)
    .map((language) => (
      <p key={language} className="admin-other-name" lang={language}>
        {getName(language) || '—'}
      </p>
    ));

/** Moves an item of a list one place up or down. */
export function MoveButtons({ index, length, onMove }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  return (
    <>
      <IconButton icon={ICONS.UP} label={t('structure.up')} isDisabled={index === 0} onClick={() => onMove(-1)} />
      <IconButton
        icon={ICONS.OPEN}
        label={t('structure.down')}
        isDisabled={index === length - 1}
        onClick={() => onMove(1)}
      />
    </>
  );
}

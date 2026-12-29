import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { ADMIN } from '../../config/admin.js';
import { MAX_SEARCH_LENGTH } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { getQuestionTopics, replaceQuestionTopic, setQuestionTopics } from '../../services/admin/edits.js';
import { splitWords } from '../../services/filters.js';
import { pickText } from '../../services/topic-structure.js';
import { changeDraft } from '../../storage/admin-store.js';
import { Field } from '../Field.jsx';
import { Markup } from '../Markup.jsx';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { IconButton } from './IconButton.jsx';

const TOPIC_PARAMETER = 'topic';

/** The questions of an exam, with the subtopics of each. */
export function QuestionsEditor({ exam }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { draft, questions } = useAdmin();
  const [parameters, setParameters] = useSearchParams();
  const topicId = parameters.get(TOPIC_PARAMETER) ?? '';
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  /** The subtopic to which all found questions should go, or null. */
  const [target, setTarget] = useState(null);

  const matches = useMemo(() => {
    const words = splitWords(search);
    return questions.filter((question) => {
      if (question.examId !== exam.id) return false;
      if (topicId && !getQuestionTopics(draft, question).includes(topicId)) return false;
      const text = `${question.id} ${question.condition ?? ''} ${question.question}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [draft, questions, exam, topicId, search]);

  const pages = Math.max(1, Math.ceil(matches.length / ADMIN.QUESTIONS_PER_PAGE));
  // Moved questions leave the list, so the last page can disappear.
  const current = Math.min(page, pages);
  const start = (current - 1) * ADMIN.QUESTIONS_PER_PAGE;
  const getName = (id) => pickText(draft.structure.topics[id]?.texts, exam.language)?.name || id;

  return (
    <>
      <div className="topic-filters">
        <Field label={t('questions.search')} className="is-search">
          <input
            type="search"
            className="input"
            maxLength={MAX_SEARCH_LENGTH}
            placeholder={t('questions.searchPlaceholder')}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field label={t('questions.topic')}>
          <TopicSelect
            exam={exam}
            value={topicId}
            emptyText={t('questions.all')}
            onChange={(id) => {
              setParameters(id ? { [TOPIC_PARAMETER]: id } : {});
              setPage(1);
            }}
          />
        </Field>
        {topicId && matches.length > 0 && (
          <Field label={t('questions.found', { count: matches.length })}>
            <TopicSelect
              exam={exam}
              value=""
              emptyText={t('questions.moveAll')}
              without={[topicId]}
              onChange={setTarget}
            />
          </Field>
        )}
      </div>
      {matches.length === 0 && <Notice>{t('questions.noMatches')}</Notice>}
      {!topicId && matches.length > 0 && <p className="hint">{t('questions.found', { count: matches.length })}</p>}
      <ul className="admin-questions">
        {matches.slice(start, start + ADMIN.QUESTIONS_PER_PAGE).map((question) => (
          <Question key={question.key} exam={exam} question={question} getName={getName} />
        ))}
      </ul>
      {pages > 1 && (
        <nav className="admin-pages">
          <button type="button" className="button" disabled={current === 1} onClick={() => setPage(current - 1)}>
            {t('questions.previous')}
          </button>
          {t('questions.page', { page: current, pages })}
          <button type="button" className="button" disabled={current === pages} onClick={() => setPage(current + 1)}>
            {t('questions.next')}
          </button>
        </nav>
      )}
      {target && (
        <Modal
          title={t('questions.moveAllTitle', { count: matches.length })}
          submitText={t('questions.move')}
          hasCancel
          onSubmit={() =>
            changeDraft((documents) => replaceQuestionTopic(documents, matches, topicId, target))
          }
          onClose={() => setTarget(null)}
        >
          <p>{t('questions.moveAllText', { from: getName(topicId), to: getName(target) })}</p>
        </Modal>
      )}
    </>
  );
}

function Question({ exam, question, getName }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { draft } = useAdmin();
  const topics = getQuestionTopics(draft, question);
  const change = (changed) => changeDraft((documents) => setQuestionTopics(documents, question, changed));
  return (
    <li>
      <strong>{question.id}</strong>
      <div lang={exam.language}>
        {question.condition && (
          <Markup source={question.condition} figures={question.conditionFigures ?? question.figures} />
        )}
        <Markup source={question.question} figures={question.figures} />
      </div>
      <div className="admin-tags">
        {topics.map((id) => (
          <span key={id} className="admin-tag" lang={exam.language}>
            {getName(id)}
            <IconButton
              icon={ICONS.REMOVE}
              label={topics.length === 1 ? t('questions.lastTopic') : t('questions.remove', { name: getName(id) })}
              isDisabled={topics.length === 1}
              onClick={() => change(topics.filter((topic) => topic !== id))}
            />
          </span>
        ))}
        <TopicSelect
          exam={exam}
          value=""
          emptyText={t('questions.add')}
          without={topics}
          onChange={(id) => change([...topics, id])}
        />
      </div>
    </li>
  );
}

/** All subtopics of the exam by topic. */
function TopicSelect({ exam, value, emptyText, without = [], onChange }) {
  const { structure } = useAdmin().draft;
  return (
    <select
      className="input"
      value={value}
      aria-label={emptyText}
      lang={exam.language}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">{emptyText}</option>
      {structure.exams[exam.id].map(({ category, topics }) => (
        <optgroup key={category} label={pickText(structure.categories[category], exam.language)}>
          {topics
            .filter((id) => !without.includes(id))
            .map((id) => (
              <option key={id} value={id}>
                {pickText(structure.topics[id]?.texts, exam.language)?.name || id}
              </option>
            ))}
        </optgroup>
      ))}
    </select>
  );
}

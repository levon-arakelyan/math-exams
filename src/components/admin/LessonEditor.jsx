import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useDeferredValue, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';
import { checkLesson, findDifferences } from '../../services/admin/check.js';
import { getExamLanguages } from '../../services/admin/documents.js';
import {
  copyPicture,
  createLesson,
  getExamsOfTopic,
  hasTopic,
  renamePicture,
  setLesson,
  setTopicTexts,
} from '../../services/admin/edits.js';
import { getLessonForExam } from '../../services/topic-list.js';
import { changeDraft } from '../../storage/admin-store.js';
import { Notice } from '../Notice.jsx';
import { LessonBody } from '../topics/LessonBody.jsx';
import { getExamNames } from './getExamNames.js';
import { LessonForm, Section } from './LessonForm.jsx';
import { TextsFields } from './TextFields.jsx';
import { SeparateTopicModal } from './TopicModals.jsx';

/** The fields of a lesson, and next to them the lesson as students of the exam will see it. */
export function LessonEditor({ exam, topicId }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  const { draft } = useAdmin();
  const languages = getExamLanguages(exam.id);
  const [language, setLanguage] = useState(exam.language);
  const [isSeparating, setIsSeparating] = useState(false);

  if (!hasTopic(draft.structure.exams[exam.id], topicId)) {
    return <Notice isError>{t('lesson.missing')}</Notice>;
  }
  const { texts } = draft.structure.topics[topicId];
  const lesson = draft.lessons[language][topicId] ?? createLesson();
  const examIds = getExamsOfTopic(draft, topicId);
  const others = examIds.filter((id) => id !== exam.id);

  return (
    <>
      <Link className="text-link" to={generatePath(ROUTES.ADMIN_EXAM, { adminExamId: exam.id })}>
        <FontAwesomeIcon icon={ICONS.PREVIOUS} />
        {t('lesson.back')}
      </Link>
      {others.length > 0 && (
        <div className="notice admin-shared">
          <p>{t('lesson.shared', { exams: getExamNames(others) })}</p>
          <button type="button" className="button" onClick={() => setIsSeparating(true)}>
            {t('lesson.separate', { exam: exam.name })}
          </button>
        </div>
      )}
      {languages.length > 1 && (
        <div className="admin-language">
          <strong>{t('lesson.language')}</strong>
          <div className="language-switch" role="group" aria-label={t('lesson.language')}>
            {languages.map((choice) => (
              <button
                key={choice}
                type="button"
                lang={choice}
                aria-pressed={choice === language}
                onClick={() => setLanguage(choice)}
              >
                {common(`languageNames.${choice}`)}
              </button>
            ))}
          </div>
          <span className="hint">{t('lesson.languageHint')}</span>
        </div>
      )}
      <div className="admin-lesson">
        <div className="admin-form">
          <Section title={t('lesson.about')}>
            <TextsFields
              languages={[language]}
              texts={texts ?? {}}
              hasSummary
              onChange={(changed) => changeDraft((documents) => setTopicTexts(documents, topicId, changed))}
            />
          </Section>
          <LessonForm
            key={language}
            topicId={topicId}
            lesson={lesson}
            language={language}
            examIds={examIds}
            copies={languages
              .filter((other) => other !== language)
              .map((other) => ({
                language: other,
                figures: draft.lessons[other][topicId]?.figures ?? {},
              }))}
            onChange={(changed) =>
              changeDraft((documents) => setLesson(documents, language, topicId, changed))
            }
            onRenamePicture={(from, to) =>
              changeDraft((documents) => renamePicture(documents, topicId, from, to))
            }
            onCopyPicture={(target, name) =>
              changeDraft((documents) => copyPicture(documents, topicId, name, language, target))
            }
          />
        </div>
        <Preview
          exam={exam}
          lesson={lesson}
          language={language}
          name={texts?.[language]?.name}
        >
          <Differences lessons={draft.lessons} topicId={topicId} languages={languages} />
        </Preview>
      </div>
      {isSeparating && (
        <SeparateTopicModal exam={exam} id={topicId} onClose={() => setIsSeparating(false)} />
      )}
    </>
  );
}

/** Reminds to change the other language too. The versions may still differ on purpose. */
function Differences({ lessons, topicId, languages }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  const differences = findDifferences(lessons, topicId, languages);
  if (differences.length === 0) return null;
  const describe = ({ language, count }) => `${common(`languageNames.${language}`)} ${count}`;
  return (
    <div className="notice is-warning">
      <p>{t('lesson.different')}</p>
      <ul>
        {differences.map(({ part, counts }) => (
          <li key={part}>{`${t(`parts.${part}`)}: ${counts.map(describe).join(', ')}`}</li>
        ))}
      </ul>
    </div>
  );
}

/** It may stay a little behind the typing, so that typing is never slow. */
function Preview({ exam, lesson, language, name, children }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const shown = useDeferredValue(lesson);
  const problems = useMemo(() => checkLesson(shown), [shown]);
  const forExam = useMemo(() => getLessonForExam(shown, exam.id), [shown, exam]);
  return (
    <aside className="admin-preview" aria-label={t('lesson.preview')}>
      {children}
      {problems.length > 0 && (
        <ul className="notice is-error">
          {problems.map(({ kind, detail }, i) => (
            <li key={i}>{t(`problems.${kind}`, { detail })}</li>
          ))}
        </ul>
      )}
      <LanguageScope language={language}>
        <article className="lesson" lang={language}>
          <h2>{name}</h2>
          <LessonBody lesson={{ figures: {}, ...forExam }} />
        </article>
      </LanguageScope>
    </aside>
  );
}

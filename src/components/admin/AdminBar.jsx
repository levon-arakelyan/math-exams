import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { ADMIN, GITHUB_ERROR, REPOSITORY } from '../../config/admin.js';
import { findAnyExam } from '../../config/all-exams.js';
import { ROUTES } from '../../config/routes.js';
import { useAdmin } from '../../hooks/useAdmin.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { VERSION } from '../../services/admin/merge.js';
import { pickText } from '../../services/topic-structure.js';
import { closeWork, discardDraft, listChanges, publish } from '../../storage/admin-store.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';

const MAX_PROBLEMS = 10;

/** What is not published yet, and the buttons for it. `onBusy` tells when nothing may be edited. */
export function AdminBar({ isBusy, onBusy }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { t: common } = useTranslation();
  const { base, draft } = useAdmin();
  const isChanged = base !== draft;
  const [isDiscarding, setIsDiscarding] = useState(false);
  /** What the last publishing returned, with `error` or `isPublished`. */
  const [result, setResult] = useState(null);
  const changes = useMemo(() => {
    const lists = Object.entries(listChanges(base, draft)).filter(([, list]) => list.length > 0);
    return lists.map(([kind, { length }]) => t(`bar.${kind}`, { count: length })).join(', ');
  }, [base, draft, t]);

  /** A step of the path to a changed text: a kind of data, a language, an exam, or a topic. */
  const getPartName = (part) =>
    t(`parts.${part}`, {
      defaultValue:
        findAnyExam(part)?.name ??
        pickText(draft.structure.topics[part]?.texts, ADMIN.LANGUAGE)?.name ??
        pickText(draft.structure.categories[part], ADMIN.LANGUAGE) ??
        common(`languageNames.${part}`, { defaultValue: part }),
    });

  const send = async (prefer) => {
    onBusy(true);
    setResult(null);
    try {
      const { problems, conflicts } = await publish(prefer);
      setResult({ problems, conflicts, isPublished: !problems && !conflicts });
    } catch (error) {
      console.error(error);
      setResult({ error: error.kind ?? GITHUB_ERROR.OTHER });
    }
    onBusy(false);
  };

  return (
    <div className="admin-bar">
      <div className="admin-bar-row">
        <p role="status">{isChanged ? t('bar.changes', { list: changes }) : t('bar.noChanges')}</p>
        <button type="button" className="button" disabled={isBusy || isChanged} onClick={closeWork}>
          {t('bar.signOut')}
        </button>
        <button
          type="button"
          className="button"
          disabled={isBusy || !isChanged}
          onClick={() => setIsDiscarding(true)}
        >
          {t('bar.discard')}
        </button>
        <button
          type="button"
          className="button is-primary"
          disabled={isBusy || !isChanged}
          onClick={() => send()}
        >
          {t(isBusy ? 'bar.publishing' : 'bar.publish')}
        </button>
      </div>
      {result?.error && <Notice isError>{t(`errors.${result.error}`)}</Notice>}
      {result?.isPublished && !isChanged && (
        <Notice>
          {t('bar.published')}{' '}
          <a href={REPOSITORY.ACTIONS_URL} target="_blank" rel="noreferrer">
            {t('bar.progress')}
          </a>
        </Notice>
      )}
      {result?.problems && isChanged && <Problems problems={result.problems} />}
      {result?.conflicts && isChanged && (
        <div className="notice is-error">
          <p>{t('bar.conflicts')}</p>
          <ul>
            {result.conflicts.map((path) => (
              <li key={path.join('/')}>{path.map(getPartName).join(' / ')}</li>
            ))}
          </ul>
          <div className="admin-actions">
            <button type="button" className="button" disabled={isBusy} onClick={() => send(VERSION.MINE)}>
              {t('bar.keepMine')}
            </button>
            <button type="button" className="button" disabled={isBusy} onClick={() => send(VERSION.THEIRS)}>
              {t('bar.keepTheirs')}
            </button>
          </div>
        </div>
      )}
      {isDiscarding && (
        <Modal
          title={t('bar.discardTitle')}
          submitText={t('bar.discard')}
          hasCancel
          onSubmit={() => {
            discardDraft();
            setResult(null);
          }}
          onClose={() => setIsDiscarding(false)}
        >
          <p>{t('bar.discardText')}</p>
        </Modal>
      )}
    </div>
  );
}

function Problems({ problems }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { structure } = useAdmin().draft;
  const shown = problems.slice(0, MAX_PROBLEMS);
  return (
    <div className="notice is-error">
      <p>{t('bar.problems', { count: problems.length })}</p>
      <ul>
        {shown.map(({ kind, detail, examId, topicId, language, category, question }, i) => (
          <li key={i}>
            {topicId && (
              <>
                <Link to={generatePath(ROUTES.ADMIN_LESSON, { adminExamId: examId, topicId })}>
                  {pickText(structure.topics[topicId]?.texts, language)?.name || topicId}
                </Link>{' '}
                ({language}){': '}
              </>
            )}
            {t(`problems.${kind}`, {
              detail,
              question,
              category: pickText(structure.categories[category], findAnyExam(examId).language) || category,
            })}
          </li>
        ))}
      </ul>
      {problems.length > shown.length && (
        <p>{t('bar.more', { count: problems.length - shown.length })}</p>
      )}
    </div>
  );
}

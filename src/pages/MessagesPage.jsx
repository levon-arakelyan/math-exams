import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { formatMoment } from '../components/students/formatMoment.js';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ViewSwitch } from '../components/tests/ViewSwitch.jsx';
import { LANGUAGE } from '../config/constants.js';
import { FEEDBACK_VIEW } from '../config/feedback.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';
import { OWNER_ID } from '../config/sync.js';
import { useRequest } from '../hooks/useRequest.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { loadMessages, markMessage } from '../storage/feedback.js';
import { getAccount } from '../storage/vault.js';
import { DefaultPage } from './DefaultPage.jsx';

/** Only for teachers: what people wrote with the feedback button. */
export function MessagesPage() {
  if (!getAccount().isTeacher) return <DefaultPage />;
  return (
    <LanguageScope language={LANGUAGE.ARMENIAN}>
      <Messages />
    </LanguageScope>
  );
}

function Messages() {
  const { t } = useTranslation();
  const { data: messages, error } = useRequest(loadMessages);
  return (
    <TestsFrame title={t('messages.title')}>
      <TestHead title={t('messages.title')} icon={ICONS.FEEDBACK} />
      <div className="test-bank">
        {messages ? (
          <MessageList messages={messages} />
        ) : (
          <Notice isError={Boolean(error)}>{t(error ? 'messages.loadError' : 'app.loading')}</Notice>
        )}
      </div>
    </TestsFrame>
  );
}

function MessageList({ messages }) {
  const { t } = useTranslation();
  const [view, setView] = useState(FEEDBACK_VIEW.NEW);
  /** What was marked on this page, by the ID of the message */
  const [marks, setMarks] = useState({});
  const [hasFailed, setHasFailed] = useState(false);
  const isDone = ({ id, doneAt }) => marks[id] ?? Boolean(doneAt);
  const groups = {
    [FEEDBACK_VIEW.NEW]: messages.filter((message) => !isDone(message)),
    [FEEDBACK_VIEW.DONE]: messages.filter(isDone),
  };

  const mark = async (id, next) => {
    setHasFailed(false);
    setMarks((now) => ({ ...now, [id]: next }));
    try {
      await markMessage(id, next);
    } catch (reason) {
      console.warn(reason);
      setMarks((now) => ({ ...now, [id]: !next }));
      setHasFailed(true);
    }
  };

  return (
    <>
      <header>
        <ViewSwitch
          label={t('messages.title')}
          views={Object.values(FEEDBACK_VIEW).map((id) => ({
            id,
            name: t(`messages.views.${id}`, { count: groups[id].length }),
          }))}
          value={view}
          onChange={setView}
        />
      </header>
      {hasFailed && <Notice isError>{t('messages.markError')}</Notice>}
      {groups[view].length === 0 ? (
        <Notice>{t(`messages.empty.${view}`)}</Notice>
      ) : (
        <ul className="test-years message-list">
          {groups[view].map((message) => (
            <Message
              key={message.id}
              message={message}
              isDone={view === FEEDBACK_VIEW.DONE}
              onMark={() => mark(message.id, view === FEEDBACK_VIEW.NEW)}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function Message({ message, isDone, onMark }) {
  const { t } = useTranslation();
  const { accountId, name, isStudent, type, text, page, questions, device, sentAt } = message;
  const known = accountId === OWNER_ID ? t('messages.owner') : (name ?? t('messages.removed'));
  return (
    <li>
      <header>
        <strong>
          {isStudent ? (
            <Link to={generatePath(ROUTES.STUDENT, { studentId: accountId })}>{known}</Link>
          ) : (
            known
          )}
        </strong>
        <span className="message-type">{t(`feedback.types.${type}`)}</span>
        <span className="hint">{formatMoment(sentAt)}</span>
      </header>
      <p className="message-text">{text}</p>
      <dl className="hint">
        <dt>{t('messages.page')}</dt>
        <dd>
          <Link to={page}>{page}</Link>
        </dd>
        {questions.length > 0 && (
          <>
            <dt>{t('messages.questions')}</dt>
            <dd>{questions.join(', ')}</dd>
          </>
        )}
        <dt>{t('messages.device')}</dt>
        <dd>{device}</dd>
      </dl>
      <button type="button" className="button" onClick={onMark}>
        {!isDone && <FontAwesomeIcon icon={ICONS.DONE} />} {t(isDone ? 'messages.reopen' : 'messages.markDone')}
      </button>
    </li>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { FEEDBACK, FEEDBACK_TYPES, TOO_MANY_REQUESTS } from '../../config/feedback.js';
import { sendFeedback } from '../../storage/feedback.js';
import { Field } from '../Field.jsx';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { ViewSwitch } from '../tests/ViewSwitch.jsx';

/** The window for a message. `draft` is { type, text }. After sending, it says thank you. */
export function FeedbackModal({ draft, onChange, onSent, onClose }) {
  const { t } = useTranslation();
  const { pathname, search } = useLocation();
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  /** The key of a text, or null. */
  const [error, setError] = useState(null);
  const textRef = useRef(null);
  // The window itself gives the focus to its first button.
  useEffect(() => textRef.current.focus(), []);

  if (isSent) {
    return (
      // Another window, so that its button gets the focus.
      <Modal key="sent" title={t('feedback.sentTitle')} submitText={t('modal.close')} onClose={onClose}>
        <p>{t('feedback.sent')}</p>
      </Modal>
    );
  }

  const submit = async (event) => {
    // The window stays open until the message is sent.
    event.preventDefault();
    if (isSending) return;
    setIsSending(true);
    setError(null);
    try {
      await sendFeedback({ ...draft, text: draft.text.trim(), page: `${pathname}${search}` });
      setIsSent(true);
      onSent();
    } catch (reason) {
      console.warn(reason);
      setError(reason.status === TOO_MANY_REQUESTS ? 'feedback.tooMany' : 'feedback.error');
      setIsSending(false);
    }
  };

  return (
    <Modal
      key="form"
      title={t('feedback.title')}
      submitText={t(isSending ? 'feedback.sending' : 'feedback.send')}
      hasCancel
      onSubmit={submit}
      onClose={onClose}
    >
      <ViewSwitch
        label={t('feedback.type')}
        views={FEEDBACK_TYPES.map((id) => ({ id, name: t(`feedback.types.${id}`) }))}
        value={draft.type}
        onChange={(type) => onChange({ ...draft, type })}
      />
      <Field label={t('feedback.text')}>
        <textarea
          ref={textRef}
          className="input feedback-text"
          value={draft.text}
          maxLength={FEEDBACK.MAX_TEXT}
          required
          onChange={({ target }) => {
            target.setCustomValidity(target.value && !target.value.trim() ? t('feedback.empty') : '');
            onChange({ ...draft, text: target.value });
          }}
        />
      </Field>
      <p className="hint">{t('feedback.note')}</p>
      {error && <Notice isError>{t(error)}</Notice>}
    </Modal>
  );
}

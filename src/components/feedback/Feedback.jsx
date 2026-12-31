import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { findAnyExam } from '../../config/all-exams.js';
import { LANGUAGE } from '../../config/constants.js';
import { FEEDBACK_TYPE } from '../../config/feedback.js';
import { ICONS } from '../../config/icons.js';
import { FeedbackProvider } from '../../hooks/useFeedback.jsx';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';
import { canSendFeedback } from '../../storage/feedback.js';
import { FeedbackModal } from './FeedbackModal.jsx';

const EMPTY = { type: FEEDBACK_TYPE.PROBLEM, text: '' };

/** The pages, and above them the button that opens the window for a message. */
export function Feedback({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  // It stays when the window is closed before sending.
  const [draft, setDraft] = useState(EMPTY);
  const { pathname } = useLocation();
  if (!canSendFeedback()) return <FeedbackProvider open={null}>{children}</FeedbackProvider>;

  const open = () => setIsOpen(true);
  // In the language of the page around it. Pages without an exam are in Armenian.
  const language = findAnyExam(pathname.split('/')[1])?.language ?? LANGUAGE.ARMENIAN;
  return (
    <FeedbackProvider open={open}>
      {children}
      <LanguageScope language={language}>
        <div className="feedback" lang={language}>
          <OpenButton onClick={open} />
          {isOpen && (
            <FeedbackModal
              draft={draft}
              onChange={setDraft}
              onSent={() => setDraft(EMPTY)}
              onClose={() => setIsOpen(false)}
            />
          )}
        </div>
      </LanguageScope>
    </FeedbackProvider>
  );
}

function OpenButton({ onClick }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className="feedback-button"
      title={t('feedback.title')}
      aria-label={t('feedback.title')}
      onClick={onClick}
    >
      <FontAwesomeIcon icon={ICONS.FEEDBACK} />
    </button>
  );
}

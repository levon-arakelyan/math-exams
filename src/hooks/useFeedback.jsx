import { createContext, use } from 'react';

const FeedbackContext = createContext(null);

/** `open` opens the window for a message. It is null when messages can't be sent. */
export const FeedbackProvider = ({ open, children }) => (
  <FeedbackContext value={open}>{children}</FeedbackContext>
);

export const useFeedback = () => use(FeedbackContext);

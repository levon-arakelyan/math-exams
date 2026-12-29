import { useTranslation } from 'react-i18next';
import { AnswerWindow } from '../components/practice/AnswerWindow.jsx';
import { ANSWER_SIDE } from '../config/constants.js';

/**
 * The open window with the questions as `otherSide` of BoardSplit, or null. `answerWindow` is from
 * useAnswerWindow, and `className` is of the window.
 */
export function useAnswerSide(answerWindow, className) {
  const { t } = useTranslation();
  if (!answerWindow.isBeside) return null;
  return {
    id: ANSWER_SIDE.ID,
    content: <AnswerWindow answerWindow={answerWindow} className={className} />,
    sizes: ANSWER_SIDE,
    dividerLabel: t('answerWindow.divider'),
    onHide: answerWindow.close,
  };
}

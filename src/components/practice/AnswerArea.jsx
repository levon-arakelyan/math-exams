import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { useOpenQuestion } from '../../hooks/useOpenQuestion.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { isTyped } from '../../services/filters.js';
import { Options } from './Options.jsx';
import { Result } from './Result.jsx';
import { TypedAnswer } from './TypedAnswer.jsx';

/**
 * The options or the text field, and the result once there is an answer. `optionColumns` lists the
 * allowed numbers of columns; without it, the options stand below each other.
 */
export function AnswerArea({ question, optionColumns }) {
  const { progress, saveAnswer, resetAnswer } = useProgress();
  const attempt = progress[question.id];
  useOpenQuestion(question.id);
  const resultRef = useRef(null);
  const resultTextRef = useRef(null);
  const inputRef = useRef(null);

  // The pressed button is disabled or removed, so keyboard users continue on what replaced it.
  const changeAndFocus = (change, targetRef) => {
    flushSync(change);
    targetRef.current.focus({ preventScroll: true });
  };
  const inputProps = {
    question,
    attempt,
    inputRef,
    onAnswer: (answer) => {
      changeAndFocus(() => saveAnswer(question, answer), resultTextRef);
      // Only as far as needed: nothing moves when the whole result is visible.
      resultRef.current.scrollIntoView({ block: 'nearest' });
    },
  };

  return (
    <>
      {isTyped(question) ? (
        // A new field after each answer or reset, so it shows only what is saved.
        <TypedAnswer key={attempt ? 'answered' : 'open'} {...inputProps} />
      ) : (
        <Options {...inputProps} columns={optionColumns} />
      )}
      {attempt && (
        <Result
          key={question.id}
          question={question}
          isCorrect={attempt.isCorrect}
          resultRef={resultRef}
          textRef={resultTextRef}
          onReset={() => changeAndFocus(() => resetAnswer(question), inputRef)}
        />
      )}
    </>
  );
}

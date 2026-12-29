import { useRef } from 'react';
import { useFittedColumns } from '../hooks/useFittedColumns.js';
import { Markup } from './Markup.jsx';

function getState(letter, answer, correct, isFinal) {
  if (!correct && letter === answer) return isFinal ? 'is-final' : 'is-chosen';
  if (!correct) return '';
  // The exam accepted several answers of some questions.
  if ([correct].flat().includes(letter)) return 'is-correct';
  return letter === answer ? 'is-incorrect' : '';
}

/**
 * The options of a question in a test, one below another, or in the first of the numbers of `columns`
 * that fits. The answer can be changed any time; without
 * `onChange` it is only shown, and with `correct` the right option is marked. `isFinal` is for an
 * answer that is already on the blank.
 */
export function Choices({ question, answer, correct, columns, isFinal = false, onChange }) {
  const gridRef = useRef(null);
  useFittedColumns(gridRef, columns);
  return (
    <div ref={gridRef} className={columns ? 'options' : 'options is-list'}>
      {question.options.map(({ letter, content }) => (
        <button
          key={letter}
          type="button"
          className={`option ${getState(letter, answer, correct, isFinal)}`}
          aria-pressed={letter === answer}
          disabled={!onChange}
          // Pressing the chosen one again removes the answer.
          onClick={() => onChange(letter === answer ? '' : letter)}
        >
          <span className="letter">{letter}</span>
          <Markup source={content} figures={question.figures} />
        </button>
      ))}
    </div>
  );
}

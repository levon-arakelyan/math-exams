import { useRef } from 'react';
import { EXERCISE } from '../config/constants.js';
import { useFittedColumns } from '../hooks/useFittedColumns.js';
import { Markup } from './Markup.jsx';

function getState(letter, answer, correct) {
  if (!correct) return letter === answer ? 'is-chosen' : '';
  if (letter === correct) return 'is-correct';
  return letter === answer ? 'is-incorrect' : '';
}

/**
 * The options of a question in a test. The answer can be changed any time; without `onChange` it is
 * only shown, and with `correct` the right option is marked.
 */
export function Choices({ question, answer, correct, onChange }) {
  const gridRef = useRef(null);
  useFittedColumns(gridRef, EXERCISE.OPTION_COLUMNS);
  return (
    <div ref={gridRef} className="options">
      {question.options.map(({ letter, content }) => (
        <button
          key={letter}
          type="button"
          className={`option ${getState(letter, answer, correct)}`}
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

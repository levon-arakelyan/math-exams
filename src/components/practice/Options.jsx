import { useRef } from 'react';
import { useFittedColumns } from '../../hooks/useFittedColumns.js';
import { Markup } from '../Markup.jsx';

function getState(value, attempt, correctAnswer) {
  if (attempt && value === correctAnswer) return 'is-correct';
  if (attempt && value === attempt.answer) return 'is-incorrect';
  return '';
}

export function Options({ question, attempt, inputRef, onAnswer, columns }) {
  const gridRef = useRef(null);
  useFittedColumns(gridRef, columns);
  return (
    <div ref={gridRef} className="options">
      {question.options.map(({ letter, content }, i) => {
        // Options without a letter, such as true and false, are identified by their text.
        const value = letter ?? content;
        return (
          <button
            key={value}
            ref={i === 0 ? inputRef : undefined}
            type="button"
            className={`option ${getState(value, attempt, question.correctAnswer)}`}
            disabled={Boolean(attempt)}
            onClick={() => onAnswer(value)}
          >
            {letter && <span className="letter">{letter}</span>}
            <Markup source={content} figures={question.figures} />
          </button>
        );
      })}
    </div>
  );
}

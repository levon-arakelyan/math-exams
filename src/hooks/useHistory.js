import { useReducer } from 'react';

const change = ({ past, present, future }, { type, next }) => {
  switch (type) {
    case 'undo':
      return past.length
        ? { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] }
        : { past, present, future };
    case 'redo':
      return future.length
        ? { past: [...past, present], present: future[0], future: future.slice(1) }
        : { past, present, future };
    default:
      return next === present
        ? { past, present, future }
        : { past: [...past, present], present: next, future: [] };
  }
};

/** A value with undo and redo. `initial` is a `history` from before, or only the first value. */
export function useHistory(initial) {
  const [history, dispatch] = useReducer(
    change,
    initial.past ? initial : { past: [], present: initial, future: [] },
  );
  return {
    history,
    commit: (next) => dispatch({ type: 'commit', next }),
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
  };
}

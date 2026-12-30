import { useState } from 'react';
import { useProgress } from './useProgress.jsx';

/**
 * The answers from when `key` last changed, for filters by status. With the newest answers, a question
 * would vanish from "Unanswered" before you read the explanation.
 */
export function useProgressFrom(key) {
  const { progress } = useProgress();
  const [saved, setSaved] = useState({ key, progress });
  if (saved.key === key) return saved.progress;
  setSaved({ key, progress });
  return progress;
}

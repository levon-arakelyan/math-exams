import { useEffect } from 'react';
import { addOpenQuestion } from '../storage/feedback.js';

/** Messages that are written while this question is on the page have its ID. */
export function useOpenQuestion(id) {
  useEffect(() => (id ? addOpenQuestion(id) : undefined), [id]);
}

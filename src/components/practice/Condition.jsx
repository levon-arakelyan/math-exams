import { useRef } from 'react';
import { useStickyText } from '../../hooks/useStickyText.js';
import { Markup } from '../Markup.jsx';

/** What the questions of an exercise share. It stays at the top while they scroll, if it is low. */
export function Condition({ exercise: { condition, figures } }) {
  const ref = useRef(null);
  const { isSticky, isStuck } = useStickyText(ref);
  const className = ['condition', 'is-card-condition', isSticky && 'is-sticky', isStuck && 'is-stuck']
    .filter(Boolean)
    .join(' ');
  return (
    <div ref={ref} className={className}>
      <Markup source={condition} figures={figures} />
    </div>
  );
}

import { useState } from 'react';
import { isMarkEmpty } from '../services/test-blank.js';

const NOTHING = { drafts: {}, activeKey: null };

/**
 * Marks on the answer blank that aren't confirmed yet. `activeKey` is the one that is asked about:
 * the last one that was changed.
 */
export function useDrafts() {
  const [{ drafts, activeKey }, setState] = useState(NOTHING);

  const remove = (key) => {
    const { [key]: _removed, ...rest } = drafts;
    setState({ drafts: rest, activeKey: Object.keys(rest).at(-1) ?? null });
  };
  const change = (key, mark) => {
    if (isMarkEmpty(mark)) remove(key);
    else setState({ drafts: { ...drafts, [key]: mark }, activeKey: key });
  };
  return { drafts, activeKey, change, remove };
}

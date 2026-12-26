import { createContext, use } from 'react';

/**
 * If the blackboard is next to the questions, as BoardSplit has decided. The blackboard doesn't look
 * at the width of the window itself, because for a moment they could disagree.
 */
export const BesideContext = createContext(false);

export const useIsBeside = () => use(BesideContext);

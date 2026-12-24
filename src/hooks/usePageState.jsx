import { createContext, use, useState } from 'react';

const PageStateContext = createContext(null);

export function PageStateProvider({ children }) {
  return <PageStateContext value={useState({})}>{children}</PageStateContext>;
}

/** Like useState, but pages find their state again when they are opened later. */
export function usePageState(key, initial) {
  const [states, setStates] = use(PageStateContext);
  const setState = (next) => setStates((all) => ({ ...all, [key]: next }));
  return [states[key] === undefined ? initial : states[key], setState];
}

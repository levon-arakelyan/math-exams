import { useSyncExternalStore } from 'react';
import { getMessageCount, subscribeToMessageCount } from '../storage/feedback.js';

/** How many messages wait for a teacher. For others it is 0. */
export const useMessageCount = () => useSyncExternalStore(subscribeToMessageCount, getMessageCount);

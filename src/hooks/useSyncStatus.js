import { useSyncExternalStore } from 'react';
import { getSyncStatus, subscribeToSyncStatus } from '../storage/sync.js';

/** One of SYNC_STATUS */
export const useSyncStatus = () => useSyncExternalStore(subscribeToSyncStatus, getSyncStatus);

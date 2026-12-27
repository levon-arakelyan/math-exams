import { useSyncExternalStore } from 'react';
import { getWork, subscribe } from '../storage/admin-store.js';

/** The work of the admin, or null before it is opened. See storage/admin-store.js. */
export const useAdmin = () => useSyncExternalStore(subscribe, getWork);

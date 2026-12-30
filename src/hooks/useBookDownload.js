import { useSyncExternalStore } from 'react';
import {
  closeDownload,
  downloadBook,
  getDownload,
  subscribeToDownloads,
} from '../storage/book-downloads.js';

/** The download of a book by its path in R2. `percent` is null when it isn't being downloaded. */
export function useBookDownload(path, name) {
  const download = useSyncExternalStore(subscribeToDownloads, () => getDownload(path));
  const hasFailed = download?.hasFailed ?? false;
  return {
    percent: download && !hasFailed ? download.percent : null,
    hasFailed,
    start: () => downloadBook(path, name),
    closeError: () => closeDownload(path),
  };
}

import { VAULT } from '../config/constants.js';
import { LIBRARY } from '../config/library.js';
import { PDF_EXTENSION, PDF_TYPE } from '../config/test-pdf.js';
import { saveFile } from '../services/save-file.js';
import { decryptFile } from './vault.js';

/**
 * The downloads of the books in the library, by their path in R2. They are kept here and not on the
 * page, so they go on when the user opens another page of the site. A download is
 * { percent, hasFailed }.
 */
const downloads = new Map();
const listeners = new Set();

function update(path, download) {
  if (download) downloads.set(path, download);
  else downloads.delete(path);
  listeners.forEach((listener) => listener());
}

export function subscribeToDownloads(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getDownload = (path) => downloads.get(path) ?? null;

/** Forgets a download that failed. */
export const closeDownload = (path) => update(path, null);

/** Reads the file part by part, to tell how much of it is here. */
async function fetchBook(path, onPercent) {
  const response = await fetch(`${LIBRARY.ADDRESS}/${path}${VAULT.EXTENSION}`);
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const size = Number(response.headers.get('Content-Length'));
  const parts = [];
  let received = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    if (size) onPercent(Math.floor((received / size) * 100));
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

/** Saves a book as a PDF with this name. */
export async function downloadBook(path, name) {
  const current = getDownload(path);
  if (current && !current.hasFailed) return;
  const showPercent = (percent) => {
    if (getDownload(path)?.percent !== percent) update(path, { percent, hasFailed: false });
  };
  update(path, { percent: 0, hasFailed: false });
  try {
    const book = await decryptFile(await fetchBook(path, showPercent));
    saveFile(`${name}${PDF_EXTENSION}`, book, PDF_TYPE);
    update(path, null);
  } catch (error) {
    console.error(error);
    update(path, { percent: 0, hasFailed: true });
  }
}

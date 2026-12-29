import { REVOKE_DELAY } from '../config/constants.js';

/** Downloads a file that was made in the browser. */
export function saveFile(name, content, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  // The browser starts reading the file after this code.
  setTimeout(() => URL.revokeObjectURL(link.href), REVOKE_DELAY);
}

/**
 * The width in percent that was chosen last in this browser for the side of a split page. `sizes`
 * are those of the side in the config.
 */
export function readSideWidth({ STORAGE_KEY, SIDE_DEFAULT }) {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || SIDE_DEFAULT;
  } catch {
    return SIDE_DEFAULT;
  }
}

export function saveSideWidth({ STORAGE_KEY }, width) {
  try {
    localStorage.setItem(STORAGE_KEY, width);
  } catch (error) {
    // The width still changes; it just isn't remembered.
    console.error(error);
  }
}

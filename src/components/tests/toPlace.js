/** Styles for something on the answer blank with this center, for `.on-blank` in tests.css. */
export const toPlace = (x, y, width, height) => ({
  '--x': x,
  '--y': y,
  ...(width && { '--width': width, '--height': height }),
});

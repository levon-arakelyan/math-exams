/**
 * The part of the board that a picture shows: { left, right, bottom, top, width }. The width is in
 * pixels, and the others are in units of the blackboard.
 */
export const getFrameSize = ({ left, right, bottom, top, width }) => ({
  width: Math.round(width),
  height: Math.round((width * (top - bottom)) / (right - left)),
});

/** The `view` of the blackboard that has the frame in the middle, in its real size. */
export const getFrameView = ({ left, right, bottom, top, width }) => ({
  center: [(left + right) / 2, (bottom + top) / 2],
  unit: width / (right - left),
});

import { AXES_SHOWN } from './blackboard.js';

/** Pictures that are drawn on the admin page. Sizes are in pixels. */
export const PICTURE = {
  EXTENSION: 'svg',
  /** The name of a new one, as in ![drawing] */
  NAME: 'drawing',
  WIDTH: { MIN: 120, MAX: 480 },
  HEIGHT: { MIN: 40, MAX: 600 },
  FONT: "'Segoe UI', system-ui, sans-serif",
  /** Digits after the point in the lines of the file */
  DECIMALS: 2,
  CONTAINER_ID: 'picture-export',
};

export const NEW_DRAWING = {
  items: [],
  /** What the picture shows, in units of the blackboard, and its width */
  frame: { left: -5, right: 5, bottom: -4, top: 4, width: 400 },
  axes: AXES_SHOWN.NONE,
  hasLines: true,
};

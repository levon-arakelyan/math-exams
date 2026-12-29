import { ROUTES } from './routes.js';

/** Pages with moving figures in the background, which can be dragged. The others have none. */
export const FIGURES_ROUTES = [ROUTES.EXAM, ROUTES.TESTS, ROUTES.TEST, ROUTES.TOPICS];

/** Where there is no room for the figures */
export const NO_FIGURES_SCREEN = '(max-width: 48rem)';
export const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** On the body, while the pointer is on a figure and while it holds one. They set the cursor. */
export const FIGURE_CLASS = { CAN_DRAG: 'can-drag-figure', DRAGGING: 'is-dragging-figure' };

/** Lengths are in pixels, angles in degrees and times in seconds. */
export const FIGURES = {
  MIN_SIZE: 88,
  MAX_SIZE: 132,
  /** One figure for so many square pixels of the window, but not fewer or more than these numbers */
  AREA: 50000,
  MIN_COUNT: 12,
  MAX_COUNT: 40,
  /** They touch as circles that are a bit smaller than the pictures: a part of the size. */
  RADIUS: 0.45,
  /** How far from the edges of its cell a figure starts: a part of the cell */
  CELL_MARGIN: 0.35,
  /** How much they are turned at the beginning, to both sides */
  MAX_ANGLE: 30,
  /** The usual speed, and the highest one after a throw */
  DRIFT: 4,
  MAX_SPEED: 900,
  SPIN: 5,
  MAX_SPIN: 90,
  /** How fast a pushed figure returns to its usual speed */
  FRICTION: 0.9,
  /** How much of its speed a figure keeps after a hit */
  BOUNCE: 0.85,
  /** How much a hit from the side turns the figures */
  TURN: 0.3,
  /** How much the last movement of the pointer counts in the speed of a held figure */
  HAND: 0.4,
  /** The shortest and the longest step. After the tab was hidden, a longer one would be a jump. */
  MIN_STEP: 0.001,
  MAX_STEP: 0.04,
  /** Slower than this, a figure stands still. */
  STILL: 0.01,
};

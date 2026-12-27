import { TOOL } from '../../config/blackboard.js';

/** Points are [x, y], and lines are [c, a, b] of ax + by + c = 0. */

const FULL_TURN = 360;
const toRadians = (degrees) => (degrees * Math.PI) / (FULL_TURN / 2);

export const add = ([x, y], [u, v], times = 1) => [x + u * times, y + v * times];
export const subtract = (p, q) => add(p, q, -1);
export const middle = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export const average = (points) =>
  points.reduce((sum, point) => add(sum, point, 1 / points.length), [0, 0]);

/** The vector with the length 1. */
export function toUnit([x, y]) {
  const length = Math.hypot(x, y);
  return [x / length, y / length];
}

export const turnLeft = ([x, y]) => [-y, x];

export function turn([x, y], degrees) {
  const angle = toRadians(degrees);
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x * cos - y * sin, x * sin + y * cos];
}

/** The unit vector nearest to the direction of a vector, among the multiples of `step` degrees. */
export function getNearestDirection([x, y], step) {
  const angle = (Math.atan2(y, x) * FULL_TURN) / (2 * Math.PI);
  return turn([1, 0], Math.round(angle / step) * step);
}

/** How far a vector goes in the direction of a unit vector, and how far to the side of it. */
export const getShares = ([x, y], [u, v]) => [x * u + y * v, Math.abs(x * v - y * u)];

/** The angle between two vectors in degrees, at most 180. */
export function angleBetween([x, y], [u, v]) {
  return (Math.abs(Math.atan2(x * v - y * u, x * u + y * v)) * FULL_TURN) / (2 * Math.PI);
}

/** The line through a point in a direction. */
export const lineThrough = ([x, y], [u, v]) => [v * x - u * y, -v, u];

export const getDirection = ([, a, b]) => [b, -a];

/** The nearest point of a line. */
export function projectOnLine([x, y], [c, a, b]) {
  const distance = (a * x + b * y + c) / (a * a + b * b);
  return [x - a * distance, y - b * distance];
}

/** Where the transformation tools move a point. `by` has the line or the points they use. */
export const TRANSFORMATIONS = {
  [TOOL.REFLECT_LINE]: (point, [line]) => subtract(add(projectOnLine(point, line), projectOnLine(point, line)), point),
  [TOOL.REFLECT_POINT]: (point, [center]) => subtract(add(center, center), point),
  [TOOL.ROTATE]: (point, [center], degrees) =>
    add(center, turn(subtract(point, center), degrees)),
  [TOOL.TRANSLATE]: (point, [from, to]) => add(point, subtract(to, from)),
};

/** A corner of the regular polygon with the side from `first` to `second`, which have 0 and 1. */
export function getCorner(first, second, sides, index) {
  let corner = first;
  let side = subtract(second, first);
  for (let i = 0; i < index; i++) {
    corner = add(corner, side);
    side = turn(side, FULL_TURN / sides);
  }
  return corner;
}

function distanceToPiece(point, start, end) {
  const [x, y] = subtract(end, start);
  const [u, v] = subtract(point, start);
  const share = Math.min(1, Math.max(0, (x * u + y * v) / (x * x + y * y || 1)));
  return Math.hypot(u - x * share, v - y * share);
}

/** What is left of a free drawing: the same array if nothing was erased, otherwise its pieces. */
export function eraseStroke(points, center, radius) {
  const isNear = points.some((point, i) => distanceToPiece(center, points[i - 1] ?? point, point) < radius);
  if (!isNear) return [points];
  const pieces = [[]];
  const keep = (point) => {
    if (Math.hypot(...subtract(point, center)) >= radius) pieces.at(-1).push(point);
    else if (pieces.at(-1).length) pieces.push([]);
  };
  points.forEach((point, i) => {
    // Long pieces are cut, so that only the erased part of them disappears.
    const from = points[i - 1] ?? point;
    const count = Math.ceil(Math.hypot(...subtract(point, from)) / (radius / 2)) || 1;
    for (let k = 1; k <= count; k++) keep(add(from, subtract(point, from), k / count));
  });
  return pieces.filter((piece) => piece.length > 1);
}

/** How exactly the ends of a function are found, as halvings of a step */
const EDGE_HALVINGS = 20;

/**
 * The closed line around what is between two functions, as places. Without `lower`, `upper`, `from`
 * or `to`, it goes up to the edge of what is visible: [left, top, right, bottom].
 */
export function getRegion({ lower, upper, from, to }, [left, top, right, bottom], steps) {
  const start = Math.max(left, from ?? left);
  const end = Math.min(right, to ?? right);
  if (start >= end) return [];
  // Far places are only a little outside, because very large numbers can't be drawn.
  const margin = top - bottom;
  const limit = (y) => Math.min(top + margin, Math.max(bottom - margin, y));
  const getEnds = (x) => [lower ? lower(x) : -Infinity, upper ? upper(x) : Infinity];
  const isThere = (x) => !getEnds(x).some(Number.isNaN);

  /** The last place where both functions exist, between one where they do and one where not. */
  const findEdge = (inside, outside) => {
    let [good, bad] = [inside, outside];
    for (let i = 0; i < EDGE_HALVINGS; i++) {
      const half = (good + bad) / 2;
      if (isThere(half)) good = half;
      else bad = half;
    }
    return good;
  };

  /** Functions like sqrt(x^2 - 1) have several pieces. */
  const pieces = [];
  let piece = null;
  let before = null;
  for (let i = 0; i <= steps; i++) {
    const x = start + ((end - start) * i) / steps;
    if (isThere(x)) {
      if (!piece) {
        piece = before === null ? [] : [findEdge(x, before)];
        pieces.push(piece);
      }
      piece.push(x);
    } else if (piece) {
      piece.push(findEdge(before, x));
      piece = null;
    }
    before = x;
  }

  const loops = pieces.map((places) => {
    const ends = places.map((x) => [x, ...getEnds(x).map(limit)]);
    const loop = [
      ...ends.map(([x, low]) => [x, low]),
      ...ends.map(([x, , high]) => [x, high]).reverse(),
    ];
    return [...loop, loop[0]];
  });
  // One line around all pieces, which goes back in the same way so that nothing is added.
  return [...loops.flat(), ...loops.map(([first]) => first).reverse()];
}

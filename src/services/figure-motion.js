import { FIGURES } from '../config/figures.js';

/**
 * The figures in the background as circles: { size, r, x, y, vx, vy, angle, spin }, where x and y are
 * the center. An `area` is { width, height }. A `held` figure is { body, x, y }, where the pointer
 * wants it to be.
 */

const FULL_TURN = 2 * Math.PI;
const between = (from, to) => from + Math.random() * (to - from);
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const getCount = ({ width, height }) =>
  clamp(Math.round((width * height) / FIGURES.AREA), FIGURES.MIN_COUNT, FIGURES.MAX_COUNT);

/** One figure somewhere in each cell of a grid, so that they are everywhere and don't overlap. */
export function createBodies(area) {
  const count = getCount(area);
  const columns = Math.ceil(Math.sqrt((count * area.width) / area.height));
  const rows = Math.ceil(count / columns);
  const inCell = (cell) => cell + between(FIGURES.CELL_MARGIN, 1 - FIGURES.CELL_MARGIN);
  return Array.from({ length: count }, (_, i) => {
    const size = between(FIGURES.MIN_SIZE, FIGURES.MAX_SIZE);
    const direction = between(0, FULL_TURN);
    return {
      size,
      r: size * FIGURES.RADIUS,
      x: inCell(i % columns) * (area.width / columns),
      y: inCell(Math.floor(i / columns)) * (area.height / rows),
      vx: Math.cos(direction) * FIGURES.DRIFT,
      vy: Math.sin(direction) * FIGURES.DRIFT,
      angle: between(-FIGURES.MAX_ANGLE, FIGURES.MAX_ANGLE),
      spin: between(-FIGURES.SPIN, FIGURES.SPIN),
    };
  });
}

/** The same figures after the size of the window has changed, with fewer or more of them if needed. */
export function fitBodies(bodies, from, to) {
  const kept = bodies.slice(0, getCount(to)).map((body) => ({
    ...body,
    x: (body.x * to.width) / from.width,
    y: (body.y * to.height) / from.height,
  }));
  return [...kept, ...createBodies(to).slice(kept.length)];
}

export const findBody = (bodies, x, y) =>
  bodies.find((body) => Math.hypot(x - body.x, y - body.y) <= body.r) ?? null;

/** Follows the pointer inside the area, and gets its speed. */
function hold({ body, x, y }, area, seconds) {
  const nextX = clamp(x, body.r, area.width - body.r);
  const nextY = clamp(y, body.r, area.height - body.r);
  const vx = (nextX - body.x) / seconds;
  const vy = (nextY - body.y) / seconds;
  const limit = Math.min(1, FIGURES.MAX_SPEED / Math.max(Math.hypot(vx, vy), 1));
  body.vx += (vx * limit - body.vx) * FIGURES.HAND;
  body.vy += (vy * limit - body.vy) * FIGURES.HAND;
  body.x = nextX;
  body.y = nextY;
}

/** Moves on, and turns back at the edges. The speed becomes the usual one little by little. */
function drift(body, area, seconds, isDrifting) {
  const slowing = Math.exp(-FIGURES.FRICTION * seconds);
  const speed = Math.hypot(body.vx, body.vy);
  const usualSpeed = isDrifting ? FIGURES.DRIFT : 0;
  if (speed > FIGURES.STILL) {
    const change = (usualSpeed + (speed - usualSpeed) * slowing) / speed;
    body.vx *= change;
    body.vy *= change;
  } else {
    const direction = between(0, FULL_TURN);
    body.vx = Math.cos(direction) * usualSpeed;
    body.vy = Math.sin(direction) * usualSpeed;
  }
  const usualSpin = isDrifting ? Math.sign(body.spin) * FIGURES.SPIN : 0;
  body.spin = usualSpin + (body.spin - usualSpin) * slowing;
  body.angle += body.spin * seconds;

  body.x += body.vx * seconds;
  body.y += body.vy * seconds;
  if (body.x < body.r) body.vx = Math.abs(body.vx);
  if (body.x > area.width - body.r) body.vx = -Math.abs(body.vx);
  if (body.y < body.r) body.vy = Math.abs(body.vy);
  if (body.y > area.height - body.r) body.vy = -Math.abs(body.vy);
  body.x = clamp(body.x, body.r, area.width - body.r);
  body.y = clamp(body.y, body.r, area.height - body.r);
}

/** Two figures that overlap are moved apart and push each other. A held one isn't pushed. */
function collide(a, b, heldBody) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || FIGURES.STILL;
  const overlap = a.r + b.r - distance;
  if (overlap <= 0) return;
  const nx = dx / distance;
  const ny = dy / distance;
  // Larger ones are heavier.
  const lightA = a === heldBody ? 0 : 1 / (a.r * a.r);
  const lightB = b === heldBody ? 0 : 1 / (b.r * b.r);
  const light = lightA + lightB;
  a.x -= (nx * overlap * lightA) / light;
  a.y -= (ny * overlap * lightA) / light;
  b.x += (nx * overlap * lightB) / light;
  b.y += (ny * overlap * lightB) / light;

  const vx = b.vx - a.vx;
  const vy = b.vy - a.vy;
  const approach = vx * nx + vy * ny;
  if (approach >= 0) return;
  const push = (-(1 + FIGURES.BOUNCE) * approach) / light;
  a.vx -= push * lightA * nx;
  a.vy -= push * lightA * ny;
  b.vx += push * lightB * nx;
  b.vy += push * lightB * ny;
  const turn = (vy * nx - vx * ny) * FIGURES.TURN;
  [a, b]
    .filter((body) => body !== heldBody)
    .forEach((body) => {
      body.spin = clamp(body.spin + turn, -FIGURES.MAX_SPIN, FIGURES.MAX_SPIN);
    });
}

/** Moves all figures by the time that has passed. Without `isDrifting` they move only when pushed. */
export function moveBodies(bodies, { area, passed, held, isDrifting }) {
  const seconds = clamp(passed, FIGURES.MIN_STEP, FIGURES.MAX_STEP);
  bodies.forEach((body) => {
    if (body === held?.body) hold(held, area, seconds);
    else drift(body, area, seconds, isDrifting);
  });
  bodies.forEach((a, i) => bodies.slice(i + 1).forEach((b) => collide(a, b, held?.body)));
}

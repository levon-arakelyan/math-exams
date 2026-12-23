/** Boxes are { x0, y0, x1, y1 } in PDF points, with y growing downwards. */
export const boxWidth = (box) => box.x1 - box.x0;
export const boxHeight = (box) => box.y1 - box.y0;
export const centerX = (box) => (box.x0 + box.x1) / 2;
export const centerY = (box) => (box.y0 + box.y1) / 2;

export const unionBox = (boxes) => ({
  x0: Math.min(...boxes.map((box) => box.x0)),
  y0: Math.min(...boxes.map((box) => box.y0)),
  x1: Math.max(...boxes.map((box) => box.x1)),
  y1: Math.max(...boxes.map((box) => box.y1)),
});

/** Empty distance between two boxes along each axis; negative when they overlap. */
export const gapX = (a, b) => Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1);
export const gapY = (a, b) => Math.max(a.y0, b.y0) - Math.min(a.y1, b.y1);
export const isNear = (a, b, distance) => gapX(a, b) <= distance && gapY(a, b) <= distance;

/** Straight distance between two boxes; 0 when they touch. */
export const distanceTo = (a, b) =>
  Math.hypot(Math.max(gapX(a, b), 0), Math.max(gapY(a, b), 0));

export const containsPoint = (box, x, y) =>
  x >= box.x0 && x <= box.x1 && y >= box.y0 && y <= box.y1;

/** Groups items that are directly or indirectly connected. */
export function cluster(items, areConnected) {
  const remaining = new Set(items);
  const groups = [];
  for (const start of items) {
    if (!remaining.delete(start)) continue;
    const group = [start];
    for (let i = 0; i < group.length; i += 1) {
      for (const candidate of remaining) {
        if (areConnected(group[i], candidate)) {
          remaining.delete(candidate);
          group.push(candidate);
        }
      }
    }
    groups.push(group);
  }
  return groups;
}

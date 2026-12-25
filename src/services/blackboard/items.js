import { IMAGE_MARK, ITEM, KIND, PICK, POINT_NAMES, TOOL, TOOL_STEPS } from '../../config/blackboard.js';
import { eraseStroke } from './geometry.js';

/**
 * The drawing is a list of items that never change: { id, group, type, parents, … }. Items come
 * after their parents. Those made together have the same `group`, and are erased together.
 */

const isPoint = ({ type }) => KIND.POINTS.includes(type);

export const getNextId = (items) => Math.max(0, ...items.map(({ id }) => id)) + 1;

/** A, B, …, Z, A1, B1, … */
function getNextName(items) {
  const used = new Set(items.map(({ name }) => name));
  for (let round = 0; ; round++) {
    const name = [...POINT_NAMES].map((letter) => letter + (round || '')).find((n) => !used.has(n));
    if (name) return name;
  }
}

export function makeItem(items, group, type, parents = [], values = {}) {
  const item = { id: getNextId(items), group, type, parents, ...values };
  return isPoint(item) ? { name: getNextName(items), ...item } : item;
}

/** Makes the sides and the inside of a polygon. */
function addPolygon(add, corners) {
  corners.forEach((corner, i) => add(ITEM.SEGMENT, [corner, corners[(i + 1) % corners.length]]));
  add(ITEM.FILL, corners);
}

/** Copies a figure with everything that it is built on. `by` are the picks after the figure. */
function transform({ tool, picks: [figureId, ...by], value, items, add }) {
  const copies = new Map();
  const values = { transformation: tool, value };

  const copy = (id) => {
    if (!copies.has(id)) copies.set(id, makeCopy(items.find((item) => item.id === id)));
    return copies.get(id);
  };
  const makeCopy = (item) => {
    const { id, group: _, type, parents, ...rest } = item;
    if (isPoint(item)) {
      const name = item.name && item.name + IMAGE_MARK;
      return add(ITEM.POINT_IMAGE, [id, ...by], { ...values, name });
    }
    if (KIND.DERIVED_LINES.includes(type)) return add(ITEM.LINE_IMAGE, [id, ...by], values);
    const copied = parents.map(copy);
    if (tool === TOOL.REFLECT_LINE && KIND.TURNING.includes(type)) {
      copied.push(...copied.splice(-2).reverse());
    }
    return add(type, copied, rest);
  };

  const figure = items.find(({ id }) => id === figureId);
  if (isPoint(figure)) copy(figureId);
  else {
    items
      .filter((item) => item.group === figure.group && !isPoint(item))
      .filter(({ type }) => PICK.FIGURE.includes(type))
      .forEach(({ id }) => copy(id));
  }
}

/** Tools that make something else than one item with the name of the tool. */
const BUILDERS = {
  [TOOL.POINT]: () => {},
  [TOOL.POINT_ON]: ({ picks, place, add }) => add(ITEM.GLIDER, picks, place),
  [TOOL.INTERSECTION]: ({ picks, items, add }) => {
    const areLines = items
      .filter(({ id }) => picks.includes(id))
      .every(({ type }) => KIND.LINES.includes(type));
    add(ITEM.INTERSECTION, picks, { index: 0 });
    if (!areLines) add(ITEM.INTERSECTION, picks, { index: 1 });
  },
  [TOOL.ANGLE]: ({ picks, add }) => {
    const [first, vertex, second] = picks;
    add(ITEM.RAY, [vertex, first]);
    add(ITEM.RAY, [vertex, second]);
    add(ITEM.ANGLE_ARC, picks);
  },
  [TOOL.TANGENT]: ({ picks, items, add }) => {
    const [curve, point] = picks.map((id) => items.find((item) => item.id === id));
    const isOnCurve = point.type === ITEM.GLIDER && point.parents[0] === curve.id;
    if (curve.type === ITEM.FUNCTION) add(ITEM.TANGENT, picks, { isOnFunction: true });
    else if (isOnCurve) add(ITEM.TANGENT, picks, { isOnCurve: true });
    else [0, 1].forEach((index) => add(ITEM.TANGENT, picks, { index }));
  },
  [TOOL.TRIANGLE]: ({ picks, add }) => addPolygon(add, picks),
  [TOOL.POLYGON]: ({ picks, add }) => addPolygon(add, picks),
  [TOOL.REGULAR_POLYGON]: ({ picks, value: sides, add }) => {
    const corners = [...picks];
    for (let index = picks.length; index < sides; index++) {
      corners.push(add(ITEM.CORNER, picks, { sides, index }));
    }
    addPolygon(add, corners);
  },
  [TOOL.PARALLELOGRAM]: ({ picks, add }) => {
    // The first point, moved like the second one to the third.
    const fourth = add(ITEM.POINT_IMAGE, picks, { transformation: TOOL.TRANSLATE });
    addPolygon(add, [...picks, fourth]);
  },
  [TOOL.SLOPE]: ({ picks, place, add }) => add(ITEM.SLOPE, picks, place),
  [TOOL.REFLECT_LINE]: transform,
  [TOOL.REFLECT_POINT]: transform,
  [TOOL.ROTATE]: transform,
  [TOOL.TRANSLATE]: transform,
};

/** What a tool makes from its picks. `place` is where the last click was, as { x, y }. */
export function build(tool, { picks, value, place }, items, group) {
  const made = [];
  const add = (type, parents, values) => {
    const item = makeItem([...items, ...made], group, type, parents, values);
    made.push(item);
    return item.id;
  };
  if (tool in BUILDERS) BUILDERS[tool]({ tool, picks, value, place, items, add });
  else add(tool, picks, value === undefined ? {} : { value });
  return made;
}

/** What is shown before all points are chosen: lines between them. */
export function connect(picks, items, group) {
  const made = [];
  picks.slice(1).forEach((id, i) => {
    made.push(makeItem([...items, ...made], group, ITEM.SEGMENT, [picks[i], id]));
  });
  return made;
}

export const getStep = (tool, picks) => {
  const { picks: steps, isOpen } = TOOL_STEPS[tool];
  return steps[picks.length] ?? (isOpen ? PICK.POINT : undefined);
};

/** Without an item, everything made together with it, and everything built on those. */
export function erase(items, erasedId) {
  const erased = new Set([erasedId]);
  let size;
  do {
    size = erased.size;
    const groups = new Set(
      items.filter((item) => erased.has(item.id) && !isPoint(item)).map(({ group }) => group),
    );
    items.forEach((item) => {
      const isMadeTogether = !isPoint(item) && groups.has(item.group);
      if (isMadeTogether || item.parents.some((id) => erased.has(id))) erased.add(item.id);
    });
  } while (erased.size > size);

  // Points made for the erased figures are erased too, unless something else needs them.
  const groups = new Set(items.filter(({ id }) => erased.has(id)).map(({ group }) => group));
  let left = items.filter(({ id }) => !erased.has(id));
  let before;
  do {
    before = left.length;
    const needed = new Set(left.flatMap(({ parents }) => parents));
    left = left.filter((item) => !isPoint(item) || needed.has(item.id) || !groups.has(item.group));
  } while (left.length < before);
  return left;
}

export function eraseStrokes(items, center, radius) {
  let isChanged = false;
  const left = [];
  items.forEach((item) => {
    if (item.type !== ITEM.STROKE) return left.push(item);
    const pieces = eraseStroke(item.points, center, radius);
    if (pieces[0] === item.points) return left.push(item);
    isChanged = true;
    pieces.forEach((points) => {
      left.push({ ...item, points, id: getNextId([...items, ...left]) });
    });
  });
  return isChanged ? left : items;
}

export const replaceItem = (items, id, changes) =>
  items.map((item) => (item.id === id ? { ...item, ...changes } : item));

/** The items after dragging, or the same array if nothing moved. `places` has [x, y] by ID. */
export function moveItems(items, places) {
  let isChanged = false;
  const moved = items.map((item) => {
    const place = places.get(item.id);
    if (!place || (place[0] === item.x && place[1] === item.y)) return item;
    isChanged = true;
    return { ...item, x: place[0], y: place[1] };
  });
  return isChanged ? moved : items;
}

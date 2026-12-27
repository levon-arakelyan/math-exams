import JXG from 'jsxgraph';
import {
  AXES,
  AXES_SHOWN,
  BOARD_COLOR,
  BOARD_PRECISION,
  BOARD_SIZE,
  BOARD_ZOOM,
  DASHED,
  GRID,
  GRID_PULL,
  ITEM,
  KIND,
  NUMBER_LINE,
  SHIFT_ANGLE,
} from '../../config/blackboard.js';
import { createFigure } from './figures.js';
import { add, getNearestDirection, getShares, subtract } from './geometry.js';
import { getFrameView } from './frame.js';

/** `y = ` and `f(x) = ` before a function */
const FUNCTION_NAME = /^\s*(y|f\s*\(\s*x\s*\))\s*=/i;
/** Where a multiplication sign is left out: 2x, 2(x + 1), x(x + 1), (x + 1)(x - 1), (x + 1)x */
const HIDDEN_PRODUCT = /((?<![a-z\d.])\d+(?:\.\d+)?|(?<![a-z])x|\))\s*(?=[a-z(])/gi;

const getLength = ([x, y], [u, v]) => Math.hypot(u - x, v - y);

const START_VIEW = { center: [0, 0], unit: BOARD_SIZE.UNIT };

/**
 * What is visible in a container of this size: [left, top, right, bottom]. JSXGraph can't start with
 * no size at all, which a container can have for a moment.
 */
const getBoundingBox = ({ clientWidth, clientHeight }, { center: [x, y], unit }) => {
  const [toSide, toTop] = [clientWidth, clientHeight].map((size) => (size || 1) / unit / 2);
  return [x - toSide, y + toTop, x + toSide, y - toTop];
};

/**
 * Shows items with JSXGraph in `container`. `view` is the place in the middle and the length of 1 in
 * pixels, as returned by getView, so it also fits a container of another size.
 * All places are [x, y] in units of the blackboard.
 */
export function createCanvas(container, view = START_VIEW) {
  const board = JXG.JSXGraph.initBoard(container, {
    boundingBox: getBoundingBox(container, view),
    keepAspectRatio: true,
    axis: false,
    showCopyright: false,
    showNavigation: false,
    precision: BOARD_PRECISION,
    keyboard: { enabled: false },
    // It would change the zoom, see below.
    resize: { enabled: false },
    pan: { enabled: true, needShift: false, needTwoFingers: false },
    zoom: { wheel: true, needShift: false, min: BOARD_ZOOM.MIN, max: BOARD_ZOOM.MAX },
  });
  // The middle stays in the middle, and the drawing keeps its size.
  const resizeObserver = new ResizeObserver(([{ contentRect }]) => {
    const { width, height } = contentRect;
    if (width && height) board.resizeContainer(width, height, true, true);
  });
  resizeObserver.observe(container);

  const styles = getComputedStyle(container);
  const getColor = (name) => styles.getPropertyValue(name).trim();
  const look = {
    figure: getColor(BOARD_COLOR.FIGURE),
    mark: getColor(BOARD_COLOR.MARK),
    grid: getColor(BOARD_COLOR.GRID),
    axis: getColor(BOARD_COLOR.AXIS),
    frame: getColor(BOARD_COLOR.FRAME),
  };

  /** What is on the board, by the ID of the item: { item, elements } */
  const shown = new Map();
  let chosen = [];
  let hasGrid = false;
  let isNumberLine = false;
  let frameLine = null;

  const remove = (elements) => [...elements].reverse().forEach((el) => board.removeObject(el));

  /** The distance of the grid lines, which is the same in both directions. */
  function getGridStep() {
    const least = (isNumberLine ? NUMBER_LINE : GRID).MIN_DISTANCE / board.unitX;
    const power = 10 ** Math.floor(Math.log10(least));
    return GRID.STEPS.map((step) => step * power).find((step) => step >= least);
  }

  const getCrossing = (place) => {
    const step = getGridStep();
    return place.map((value) => Math.round(value / step) * step);
  };

  /** The first of the `places` that is near enough to stick to it. */
  function findNear(places, place, pointerType) {
    const pull = GRID_PULL[pointerType] ?? GRID_PULL.mouse;
    return places.find((other) => getLength(other, place) * board.unitX <= pull);
  }

  const isInDirection = (from, direction, place) =>
    getShares(subtract(place, from), direction)[1] < JXG.Math.eps;

  /**
   * The nearest place to `place` in one of the directions of Shift from the point with the ID
   * `fromId`. It only sticks to the grid where the grid is in the same direction.
   */
  function align(fromId, place, pointerType) {
    const point = shown.get(fromId).elements[0];
    const from = [point.X(), point.Y()];
    const direction = getNearestDirection(subtract(place, from), SHIFT_ANGLE);
    const aligned = add(from, direction, getShares(subtract(place, from), direction)[0]);
    if (!hasGrid) return { place: aligned, from, direction };
    const onAxes = [1, 0]
      .filter((axis) => Math.abs(direction[axis]) > JXG.Math.eps)
      .map((axis) => add(from, direction, -from[axis] / direction[axis]));
    const places = [getCrossing(aligned), ...onAxes].filter((other) =>
      isInDirection(from, direction, other),
    );
    return { place: findNear(places, aligned, pointerType) ?? aligned, from, direction };
  }

  /** The nearest crossing of the visible grid lines or, if it is too far, the nearest axis. */
  function stickToGrid([x, y], pointerType) {
    if (!hasGrid) return [x, y];
    const places = [[x, 0], [0, y]].sort((a, b) => getLength(a, [x, y]) - getLength(b, [x, y]));
    return findNear([getCrossing([x, y]), ...places], [x, y], pointerType) ?? [x, y];
  }

  /** Points also stick to the grid while they are dragged, but not when their figure is. */
  function letStick(point) {
    point.on('drag', (event) => {
      const place = stickToGrid([point.X(), point.Y()], event.pointerType);
      point.setPositionDirectly(JXG.COORDS_BY_USER, place);
    });
  }

  function create(item) {
    const parents = item.parents.map((id) => shown.get(id).elements[0]);
    const count = board.objectsList.length;
    try {
      const elements = createFigure({ board, item, parents, look, getGridStep });
      if (item.type === ITEM.POINT) letStick(elements[0]);
      return elements;
    } catch (error) {
      console.error(error);
      // What was made before the error would fail again with every change of the board.
      remove(board.objectsList.slice(count));
      return [];
    }
  }

  AXES.forEach((item) => shown.set(item.id, { item, elements: create(item) }));

  /** Where the numbers on each axis are if it isn't a number line */
  const axisLabels = new Map(
    AXES.map(({ id }) => {
      const { offset } = shown.get(id).elements[0].defaultTicks.visProp.label;
      return [id, { anchorX: 'left', offset }];
    }),
  );

  const getPixels = ({ clientX, clientY }) => {
    const { left, top } = container.getBoundingClientRect();
    return [clientX - left, clientY - top];
  };

  return {
    /** Items that are the same object as before stay, and the others are made again. */
    show(items) {
      const kept = new Set(AXES.map(({ id }) => id));
      items.forEach((item) => {
        const isSame = shown.get(item.id)?.item === item;
        if (isSame && item.parents.every((id) => kept.has(id))) kept.add(item.id);
      });
      [...shown].reverse().forEach(([id, { elements }]) => {
        if (kept.has(id)) return;
        remove(elements);
        shown.delete(id);
      });
      items.forEach((item) => {
        if (!kept.has(item.id)) shown.set(item.id, { item, elements: create(item) });
      });
    },

    /** Marks the items that a tool already has. */
    choose(ids) {
      const paint = (id, isChosen) => {
        const { item, elements } = shown.get(id) ?? {};
        if (!elements?.length || KIND.POINTS.includes(item.type)) return;
        const color = item.type === ITEM.AXIS ? look.axis : look.figure;
        elements[0].setAttribute({ strokeColor: isChosen ? look.mark : color });
      };
      chosen.filter((id) => !ids.includes(id)).forEach((id) => paint(id, false));
      ids.forEach((id) => paint(id, true));
      chosen = ids;
    },

    /** The nearest item at the pointer with one of the `types`, listed by priority. */
    find(event, items, types, precision = BOARD_PRECISION[event.pointerType]) {
      const pixels = getPixels(event);
      board.options.precision.hasPoint = precision ?? BOARD_PRECISION.mouse;
      const found = items.filter(({ id, type }) => {
        const element = shown.get(id)?.elements[0];
        return types.includes(type) && element?.visPropCalc.visible && element.hasPoint(...pixels);
      });
      const getDistance = ({ id }) => {
        const [, x, y] = shown.get(id).elements[0].coords.scrCoords;
        return Math.hypot(x - pixels[0], y - pixels[1]);
      };
      const points = found.filter(({ type }) => KIND.POINTS.includes(type));
      if (points.length) return points.sort((a, b) => getDistance(a) - getDistance(b))[0];
      // The inside of a figure is only meant if there is no line.
      return found.find(({ type }) => !KIND.AREAS.includes(type)) ?? found[0];
    },

    /** The point that is exactly here. */
    findPointAt: (place, items) =>
      items.find(({ id, type }) => {
        const [point] = shown.get(id)?.elements ?? [];
        if (!point || !KIND.POINTS.includes(type)) return false;
        return getLength([point.X(), point.Y()], place) < JXG.Math.eps;
      }),

    stickToGrid,

    /** Where a click with Shift goes: a place, or the point at the pointer if it is on the way. */
    align(event, fromId, pointItem) {
      const { place, from, direction } = align(fromId, this.getPlace(event), event.pointerType);
      const point = pointItem && shown.get(pointItem.id).elements[0];
      const isOnWay = point && isInDirection(from, direction, [point.X(), point.Y()]);
      return isOnWay ? [point.X(), point.Y()] : place;
    },
    getPlace: (event) => board.getUsrCoordsOfMouse(event).slice(0, 2),
    getPixels,
    toUnits: (pixels) => pixels / board.unitX,

    /** Calls `onMove` with the places of all movable items when the pointer is released. */
    onRelease(onMove) {
      board.on('up', () => {
        const places = new Map();
        shown.forEach(({ item, elements }, id) => {
          if (elements.length && KIND.MOVABLE.includes(item.type)) {
            places.set(id, [elements[0].X(), elements[0].Y()]);
          }
        });
        onMove(places);
      });
    },

    /** Tells that the elements already are where the items are, after dragging them. */
    accept(items) {
      items.forEach((item) => {
        if (shown.has(item.id)) shown.get(item.id).item = item;
      });
    },

    /** `axes` is one of AXES_SHOWN. Without `hasLines`, the axes only have marks. */
    showGrid(axes, hasLines = true) {
      hasGrid = axes === AXES_SHOWN.BOTH;
      isNumberLine = axes === AXES_SHOWN.X;
      AXES.forEach(({ id, direction: [isHorizontal] }) => {
        const [axis] = shown.get(id).elements;
        axis.setAttribute({ visible: hasGrid || (isNumberLine && isHorizontal === 1) });
        axis.defaultTicks.setAttribute({
          majorHeight: hasGrid && hasLines ? -1 : BOARD_SIZE.TICK,
          strokeColor: hasGrid && hasLines ? look.grid : look.axis,
          drawZero: isNumberLine,
          label: isNumberLine ? NUMBER_LINE.LABEL : axisLabels.get(id),
        });
      });
      board.fullUpdate();
    },

    /** Marks the part of the board that a picture will have, and shows it in its real size. */
    showFrame(frame) {
      if (frameLine) board.removeObject(frameLine);
      board.setBoundingBox(getBoundingBox(container, getFrameView(frame)), true);
      const { left, right, bottom, top } = frame;
      const corners = [[left, right, right, left, left], [bottom, bottom, top, top, bottom]];
      frameLine = board.create('curve', corners, {
        strokeColor: look.frame,
        strokeWidth: BOARD_SIZE.MARK,
        dash: DASHED,
        fixed: true,
        highlight: false,
      });
    },

    /** A copy of the drawing as it is now. */
    copySvg: () => board.renderer.svgRoot.cloneNode(true),

    /** If a point is somewhere, which an intersection isn't when the figures don't cross. */
    isSomewhere: (id) => shown.get(id).elements[0]?.isReal ?? false,

    /** The function without `y =`, or null if it can't be calculated. */
    readFunction(text) {
      const expression = text
        .replace(FUNCTION_NAME, '')
        .replace(HIDDEN_PRODUCT, '$1*')
        .trim();
      try {
        return typeof board.jc.snippet(expression, true, 'x')(1) === 'number' ? expression : null;
      } catch {
        return null;
      }
    },

    /** A number that may be typed as an expression, such as PI/2, or null. */
    readNumber(text) {
      try {
        const number = board.jc.snippet(text.replace(',', '.'), true, 'x')(0);
        return Number.isFinite(number) ? number : null;
      } catch {
        return null;
      }
    },

    getView() {
      const [left, top, right, bottom] = board.getBoundingBox();
      return { center: [(left + right) / 2, (top + bottom) / 2], unit: board.unitX };
    },
    destroy() {
      resizeObserver.disconnect();
      JXG.JSXGraph.freeBoard(board);
    },
  };
}

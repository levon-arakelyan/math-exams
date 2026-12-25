import JXG from 'jsxgraph';
import {
  BOARD_COLOR,
  BOARD_PRECISION,
  BOARD_SIZE,
  BOARD_ZOOM,
  GRID,
  GRID_PULL,
  ITEM,
  KIND,
  SHIFT_ANGLE,
} from '../../config/blackboard.js';
import { createFigure } from './figures.js';
import { add, getNearestDirection, getShares, subtract } from './geometry.js';

/** `y = ` and `f(x) = ` before a function */
const FUNCTION_NAME = /^\s*(y|f\s*\(\s*x\s*\))\s*=/i;
/** Where a multiplication sign is left out: 2x, 2(x + 1), x(x + 1), (x + 1)(x - 1), (x + 1)x */
const HIDDEN_PRODUCT = /((?<![a-z\d.])\d+(?:\.\d+)?|(?<![a-z])x|\))\s*(?=[a-z(])/gi;

const getLength = ([x, y], [u, v]) => Math.hypot(u - x, v - y);

const getStartView = ({ clientWidth, clientHeight }) => {
  const [x, y] = [clientWidth, clientHeight].map((size) => size / BOARD_SIZE.UNIT / 2);
  return [-x, y, x, -y];
};

/**
 * Shows items with JSXGraph in `container`. `view` is what is visible, as returned by getView.
 * All places are [x, y] in units of the blackboard.
 */
export function createCanvas(container, view) {
  const board = JXG.JSXGraph.initBoard(container, {
    boundingBox: view ?? getStartView(container),
    keepAspectRatio: true,
    axis: false,
    showCopyright: false,
    showNavigation: false,
    precision: BOARD_PRECISION,
    keyboard: { enabled: false },
    pan: { enabled: true, needShift: false, needTwoFingers: false },
    zoom: { wheel: true, needShift: false, min: BOARD_ZOOM.MIN, max: BOARD_ZOOM.MAX },
  });
  const styles = getComputedStyle(container);
  const getColor = (name) => styles.getPropertyValue(name).trim();
  const look = { figure: getColor(BOARD_COLOR.FIGURE), mark: getColor(BOARD_COLOR.MARK) };

  /** What is on the board, by the ID of the item: { item, elements } */
  const shown = new Map();
  let chosen = [];
  let gridElements = [];

  const remove = (elements) => [...elements].reverse().forEach((el) => board.removeObject(el));

  /** The distance of the grid lines, which is the same in both directions. */
  function getGridStep() {
    const least = GRID.MIN_DISTANCE / board.unitX;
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
    if (!gridElements.length) return { place: aligned, from, direction };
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
    if (!gridElements.length) return [x, y];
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
      const elements = createFigure({ board, item, parents, look });
      if (item.type === ITEM.POINT) letStick(elements[0]);
      return elements;
    } catch (error) {
      console.error(error);
      // What was made before the error would fail again with every change of the board.
      remove(board.objectsList.slice(count));
      return [];
    }
  }

  const getPixels = ({ clientX, clientY }) => {
    const { left, top } = container.getBoundingClientRect();
    return [clientX - left, clientY - top];
  };

  return {
    /** Items that are the same object as before stay, and the others are made again. */
    show(items) {
      const kept = new Set();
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
        elements[0].setAttribute({ strokeColor: isChosen ? look.mark : look.figure });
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
      return found.find(({ type }) => type !== ITEM.FILL) ?? found[0];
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

    showGrid(isVisible) {
      remove(gridElements);
      if (!isVisible) {
        gridElements = [];
        return;
      }
      const color = getColor(BOARD_COLOR.GRID);
      gridElements = [
        [1, 0],
        [0, 1],
      ].map((end) =>
        board.create('axis', [[0, 0], end], {
          // As high as the board, which makes them a grid
          ticks: {
            majorHeight: -1,
            minorTicks: 0,
            insertTicks: false,
            ticksDistance: getGridStep(),
            strokeColor: color,
            strokeOpacity: 1,
          },
          highlight: false,
        }),
      );
      // The step follows the zoom. JSXGraph takes a function only after the axes are made.
      gridElements.forEach((axis) => axis.defaultTicks.setAttribute({ ticksDistance: getGridStep }));
    },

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

    getView: () => board.getBoundingBox(),
    destroy: () => JXG.JSXGraph.freeBoard(board),
  };
}

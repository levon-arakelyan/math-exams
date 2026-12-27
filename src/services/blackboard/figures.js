import JXG from 'jsxgraph';
import {
  AREA_LAYER,
  BOARD_SIZE,
  DASHED,
  FILL_OPACITY,
  ITEM,
  MARK_SIZE,
  MEASURE_DECIMALS,
  SHADE_STEPS,
} from '../../config/blackboard.js';
import {
  add,
  angleBetween,
  average,
  getCorner,
  getDirection,
  getRegion,
  getShares,
  lineThrough,
  middle,
  projectOnLine,
  subtract,
  toUnit,
  TRANSFORMATIONS,
  turnLeft,
} from './geometry.js';

const UNNAMED = { name: '', withLabel: false, highlight: false };
const HIDDEN = { ...UNNAMED, visible: false };
/** As a text of the picture, so that typed text is never read as HTML. */
const PLAIN_TEXT = { display: 'internal', parse: false, highlight: false };

const getPlace = (point) => [point.X(), point.Y()];
const getPlaces = (points) => points.map(getPlace);
const format = (value) => String(Number(value.toFixed(MEASURE_DECIMALS)));

/** `get` returns [x, y], or [c, a, b] of a line. JSXGraph wants a function for each number. */
const split = (get, count) => Array.from({ length: count }, (_, i) => () => get()[i]);

const getFigureLook = ({ figure }) => ({
  ...UNNAMED,
  strokeColor: figure,
  strokeWidth: BOARD_SIZE.LINE,
  fillColor: 'none',
});
const getMarkLook = ({ mark }) => ({
  ...UNNAMED,
  strokeColor: mark,
  strokeWidth: BOARD_SIZE.MARK,
  fillColor: 'none',
  fixed: true,
});

function createPoint(type, { board, item, look }, parents) {
  return board.create(type, parents, {
    name: item.name,
    withLabel: Boolean(item.name),
    size: BOARD_SIZE.POINT,
    strokeColor: look.mark,
    fillColor: look.mark,
    highlight: false,
    label: {
      ...PLAIN_TEXT,
      fixed: true,
      offset: BOARD_SIZE.POINT_LABEL_OFFSET,
      fontSize: BOARD_SIZE.LABEL_FONT,
      strokeColor: look.figure,
    },
  });
}

/** An element of JSXGraph with the same parents. */
const simple = (type, attributes) => ({ board, parents, look }) =>
  board.create(type, parents, { ...getFigureLook(look), ...attributes });

const createDerivedPoint = (context, get) => createPoint('point', context, split(get, 2));

const createDerivedLine = ({ board, look }, get) =>
  board.create('line', split(get, 3), { ...getFigureLook(look), fixed: true });

function createLabel({ board, look }, getCenter, getText) {
  return board.create('text', [...split(getCenter, 2), getText], {
    ...PLAIN_TEXT,
    fixed: true,
    anchorX: 'middle',
    anchorY: 'middle',
    fontSize: BOARD_SIZE.LABEL_FONT,
    strokeColor: look.mark,
  });
}

/** A curve through points that are calculated again when something moves. */
function createPath({ board }, getPoints, attributes) {
  const path = board.create('curve', [[], []], attributes);
  path.updateDataArray = () => {
    const points = getPoints();
    path.dataX = points.map(([x]) => x);
    path.dataY = points.map(([, y]) => y);
  };
  board.update();
  return path;
}

const createMark = (context, getPoints) =>
  createPath(context, getPoints, getMarkLook(context.look));

const createShade = (context, getPoints) =>
  createPath(context, getPoints, {
    ...UNNAMED,
    strokeWidth: 0,
    fillColor: context.look.mark,
    fillOpacity: FILL_OPACITY,
    layer: AREA_LAYER,
    hasInnerPoints: true,
    fixed: true,
  });

/** JSXGraph draws a square instead of an arc if the angle is right. */
const createAngleArc = ({ board, parents, look }, attributes) =>
  board.create('nonreflexangle', parents, {
    ...attributes,
    radius: MARK_SIZE.ANGLE,
    fillColor: look.mark,
    fillOpacity: FILL_OPACITY,
    fixed: true,
  });

/** The vertex of an angle and the directions of its sides. */
const getAngle = (parents) => {
  const [first, vertex, second] = getPlaces(parents);
  return [vertex, toUnit(subtract(first, vertex)), toUnit(subtract(second, vertex))];
};

/** The direction of the bisector, also for a straight angle. */
const getBisector = (first, second) => {
  const sum = add(first, second);
  return Math.hypot(...sum) > Number.EPSILON ? toUnit(sum) : turnLeft(first);
};

const getEnds = (segment) => getPlaces([segment.point1, segment.point2]);

/** Next to the middle of a segment. */
function getLabelPlace(segment) {
  const [start, end] = getEnds(segment);
  return add(middle(start, end), turnLeft(toUnit(subtract(end, start))), MARK_SIZE.LABEL);
}

function transformPlace({ item, parents: [, ...by] }, place) {
  const places = by.map((parent) => (JXG.isPoint(parent) ? getPlace(parent) : getForm(parent)));
  return TRANSFORMATIONS[item.transformation](place, places, item.value);
}

const getForm = (line) => line.stdform.slice(0, 3);

const isArc = ({ type }) => type === JXG.OBJECT_TYPE_ARC || type === JXG.OBJECT_TYPE_SECTOR;
const isRound = (figure) => figure.elementClass === JXG.OBJECT_CLASS_CIRCLE || isArc(figure);

/** If a place on the extended figure is on the figure itself: a segment, a ray or an arc. */
function isOnFigure(figure, place) {
  if (figure.elementClass === JXG.OBJECT_CLASS_LINE) {
    const [start, end] = getEnds(figure);
    const along = subtract(end, start);
    const share = getShares(subtract(place, start), along)[0] / Math.hypot(...along) ** 2;
    return (
      (figure.evalVisProp('straightfirst') || share > -JXG.Math.eps) &&
      (figure.evalVisProp('straightlast') || share < 1 + JXG.Math.eps)
    );
  }
  if (!isArc(figure)) return true;
  const coords = new JXG.Coords(JXG.COORDS_BY_USER, place, figure.board);
  return JXG.Math.Geometry.coordsOnArc(figure, coords);
}

const NOWHERE = [NaN, NaN];

/** Where two figures cross. JSXGraph also finds crossings of their extensions. */
function createIntersection(context) {
  const { board, item, parents } = context;
  const { Geometry } = JXG.Math;
  const createFinder = (index) => {
    const find = parents.every(isRound)
      ? () => Geometry.meet(...parents.map(({ stdform }) => stdform), index, board)
      : Geometry.intersectionFunction(board, ...parents, index, 0, true);
    // Two curves that don't cross have no coordinates at all.
    return () => find().usrCoords ?? [0, ...NOWHERE];
  };
  const [findFirst, find] = [0, item.index].map(createFinder);

  return createDerivedPoint(context, () => {
    const [isFound, ...place] = find();
    if (!isFound || !parents.every((figure) => isOnFigure(figure, place))) return NOWHERE;
    // Figures that only touch each other have one common point.
    const isRepeated =
      item.index > 0 &&
      Math.hypot(...subtract(place, findFirst().slice(1))) < JXG.Math.eps;
    return isRepeated ? NOWHERE : place;
  });
}

const CREATORS = {
  [ITEM.STROKE]: ({ board, item, look }) =>
    board.create(
      'curve',
      [item.points.map(([x]) => x), item.points.map(([, y]) => y)],
      { ...getFigureLook(look), fixed: true, lineCap: 'round', needsRegularUpdate: false },
    ),
  [ITEM.TEXT]: ({ board, item, look }) =>
    board.create('text', [item.x, item.y, item.text], {
      ...PLAIN_TEXT,
      anchorY: 'middle',
      fontSize: BOARD_SIZE.TEXT_FONT,
      strokeColor: look.figure,
    }),

  [ITEM.POINT]: (context) => createPoint('point', context, [context.item.x, context.item.y]),
  [ITEM.GLIDER]: (context) =>
    createPoint('glider', context, [context.item.x, context.item.y, context.parents[0]]),
  [ITEM.INTERSECTION]: createIntersection,
  [ITEM.MIDPOINT]: (context) =>
    createDerivedPoint(context, () => middle(...getPlaces(context.parents))),
  [ITEM.CORNER]: (context) =>
    createDerivedPoint(context, () =>
      getCorner(...getPlaces(context.parents), context.item.sides, context.item.index),
    ),
  [ITEM.POINT_IMAGE]: (context) =>
    createDerivedPoint(context, () => transformPlace(context, getPlace(context.parents[0]))),

  [ITEM.AXIS]: ({ board, item, look, getGridStep }) => {
    const axis = board.create('axis', [[0, 0], item.direction], {
      // As high as the board, which makes them a grid
      ticks: {
        majorHeight: -1,
        minorTicks: 0,
        insertTicks: false,
        ticksDistance: getGridStep(),
        strokeColor: look.grid,
        strokeOpacity: 1,
      },
      strokeColor: look.axis,
      highlight: false,
      visible: false,
    });
    // The step follows the zoom. JSXGraph takes a function only after the axis is made.
    axis.defaultTicks.setAttribute({ ticksDistance: getGridStep });
    return axis;
  },
  [ITEM.SEGMENT]: simple('segment'),
  [ITEM.LINE]: simple('line'),
  [ITEM.RAY]: simple('line', { straightFirst: false }),
  [ITEM.VECTOR]: simple('arrow'),
  [ITEM.PERPENDICULAR]: (context) =>
    createDerivedLine(context, () => {
      const [line, point] = context.parents;
      return lineThrough(getPlace(point), turnLeft(getDirection(getForm(line))));
    }),
  [ITEM.PARALLEL]: (context) =>
    createDerivedLine(context, () => {
      const [line, point] = context.parents;
      return lineThrough(getPlace(point), getDirection(getForm(line)));
    }),
  [ITEM.PERPENDICULAR_BISECTOR]: (context) =>
    createDerivedLine(context, () => {
      const [start, end] = getPlaces(context.parents);
      return lineThrough(middle(start, end), turnLeft(subtract(end, start)));
    }),
  [ITEM.LINE_IMAGE]: (context) =>
    createDerivedLine(context, () => {
      const form = getForm(context.parents[0]);
      const place = projectOnLine([0, 0], form);
      const [start, end] = [place, add(place, getDirection(form))].map((point) =>
        transformPlace(context, point),
      );
      return lineThrough(start, subtract(end, start));
    }),
  [ITEM.ANGLE_BISECTOR]: ({ board, parents, look }) => {
    const target = board.create(
      'point',
      split(() => {
        const [vertex, first, second] = getAngle(parents);
        return add(vertex, getBisector(first, second));
      }, 2),
      HIDDEN,
    );
    const ray = board.create('line', [parents[1], target], {
      ...getFigureLook(look),
      straightFirst: false,
      fixed: true,
    });
    return [ray, target];
  },
  [ITEM.TANGENT]: (context) => {
    const { board, item, parents, look } = context;
    const [curve, point] = parents;
    if (item.isOnFunction) {
      // Where the graph is above or below the point
      return createDerivedLine(context, () => {
        const x = point.X();
        const slope = JXG.Math.Numerics.D(curve.Y, curve)(x);
        return lineThrough([x, curve.Y(x)], [1, slope]);
      });
    }
    const attributes = { ...getFigureLook(look), fixed: true };
    if (item.isOnCurve) return board.create('tangent', [point], attributes);
    const tangent = board.create('tangentto', [curve, point, item.index], {
      ...attributes,
      polar: HIDDEN,
      point: HIDDEN,
    });
    return [tangent, tangent.point, tangent.polar];
  },

  [ITEM.FILL]: ({ board, parents, look }) =>
    board.create('polygon', parents, {
      ...UNNAMED,
      withLines: false,
      hasInnerPoints: true,
      fillColor: look.mark,
      fillOpacity: FILL_OPACITY,
    }),

  [ITEM.CIRCLE]: simple('circle'),
  [ITEM.RADIUS_CIRCLE]: ({ board, item, parents, look }) =>
    board.create('circle', [parents[0], item.value], getFigureLook(look)),
  [ITEM.CIRCUMCIRCLE]: simple('circumcircle', { center: HIDDEN }),
  [ITEM.INCIRCLE]: simple('incircle', { center: HIDDEN }),
  [ITEM.SEMICIRCLE]: simple('semicircle', { center: HIDDEN }),
  [ITEM.ARC]: simple('arc'),
  [ITEM.SECTOR]: ({ board, parents, look }) =>
    board.create('sector', parents, {
      ...getFigureLook(look),
      fillColor: look.mark,
      fillOpacity: FILL_OPACITY,
    }),

  [ITEM.ANGLE_ARC]: (context) => createAngleArc(context, getFigureLook(context.look)),
  [ITEM.ANGLE_SIZE]: (context) => {
    const { parents, look } = context;
    const mark = createAngleArc(context, getMarkLook(look));
    const label = createLabel(
      context,
      () => {
        const [vertex, first, second] = getAngle(parents);
        return add(vertex, getBisector(first, second), MARK_SIZE.ANGLE_LABEL);
      },
      () => `${format(angleBetween(...getAngle(parents).slice(1)))}°`,
    );
    return [mark, label];
  },
  [ITEM.RIGHT_ANGLE]: (context) =>
    createMark(context, () => {
      const [vertex, first, second] = getAngle(context.parents);
      const start = add(vertex, first, MARK_SIZE.RIGHT_ANGLE);
      const end = add(vertex, second, MARK_SIZE.RIGHT_ANGLE);
      return [start, add(start, second, MARK_SIZE.RIGHT_ANGLE), end];
    }),
  [ITEM.EQUAL_MARKS]: (context) =>
    createMark(context, () => {
      const { value: count } = context.item;
      const [start, end] = getEnds(context.parents[0]);
      const along = toUnit(subtract(end, start));
      return Array.from({ length: count }, (_, i) => {
        const shift = (i - (count - 1) / 2) * MARK_SIZE.EQUAL_GAP;
        const center = add(middle(start, end), along, shift);
        const side = turnLeft(along);
        // The last point is a gap before the next mark.
        return [
          add(center, side, MARK_SIZE.EQUAL),
          add(center, side, -MARK_SIZE.EQUAL),
          [NaN, NaN],
        ];
      }).flat();
    }),
  [ITEM.LENGTH]: (context) => {
    const [segment] = context.parents;
    const getLength = () => Math.hypot(...subtract(...getEnds(segment)));
    return createLabel(context, () => getLabelPlace(segment), () => format(getLength()));
  },
  [ITEM.AREA]: (context) => {
    const [figure] = context.parents;
    const getCenter = () => {
      if (figure.vertices) return average(getPlaces(figure.vertices.slice(0, -1)));
      const center = getPlace(figure.center ?? figure.point1);
      // Below the center of a circle, where the point has its name.
      return add(center, [0, -1], MARK_SIZE.LABEL);
    };
    return createLabel(context, getCenter, () => `S = ${format(Math.abs(figure.Area()))}`);
  },
  [ITEM.SLOPE]: (context) => {
    const { item, parents: [line] } = context;
    const getPosition = () => {
      const form = getForm(line);
      const side = turnLeft(toUnit(getDirection(form)));
      return add(projectOnLine([item.x, item.y], form), side, MARK_SIZE.LABEL);
    };
    // A vertical line has no slope.
    const getText = () => {
      const slope = line.getSlope();
      return `k = ${Number.isFinite(slope) ? format(slope) : '∞'}`;
    };
    return createLabel(context, getPosition, getText);
  },

  [ITEM.FUNCTION]: ({ board, item, look }) =>
    board.create('functiongraph', [item.value, item.from, item.to], {
      ...getFigureLook(look),
      fixed: true,
    }),
  [ITEM.ELLIPSE]: simple('ellipse'),
  [ITEM.PARABOLA]: simple('parabola'),
  [ITEM.HYPERBOLA]: simple('hyperbola'),

  [ITEM.REGION]: (context) => {
    const { board, item } = context;
    const [lower, upper] = [item.lower, item.upper].map(
      (expression) => expression && board.jc.snippet(expression, true, 'x'),
    );
    return createShade(context, () =>
      getRegion({ ...item, lower, upper }, board.getBoundingBox(), SHADE_STEPS),
    );
  },
  [ITEM.INSIDE]: (context) => {
    const [figure] = context.parents;
    return createShade(context, () => {
      const start = figure.minX();
      const step = (figure.maxX() - start) / SHADE_STEPS;
      return Array.from({ length: SHADE_STEPS }, (_, i) => start + i * step).map((angle) => [
        figure.X(angle),
        figure.Y(angle),
      ]);
    });
  },
};

/** The JSXGraph elements of an item. The first one is the figure itself, the others only help. */
export function createFigure(context) {
  const elements = [CREATORS[context.item.type](context)].flat();
  if (context.item.isDashed) elements[0].setAttribute({ dash: DASHED });
  return elements;
}

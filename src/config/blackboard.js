import { MIN_PAGE_WIDTH } from './constants.js';

/** The tools of the blackboard. The values are also the names of their labels and hints in common.json. */
export const TOOL = {
  MOVE: 'move',
  PENCIL: 'pencil',
  TEXT: 'text',
  ERASER: 'eraser',

  POINT: 'point',
  POINT_ON: 'pointOn',
  INTERSECTION: 'intersection',
  MIDPOINT: 'midpoint',

  SEGMENT: 'segment',
  LINE: 'line',
  RAY: 'ray',
  VECTOR: 'vector',
  ANGLE: 'angle',
  PERPENDICULAR: 'perpendicular',
  PARALLEL: 'parallel',
  ANGLE_BISECTOR: 'angleBisector',
  PERPENDICULAR_BISECTOR: 'perpendicularBisector',
  TANGENT: 'tangent',

  TRIANGLE: 'triangle',
  POLYGON: 'polygon',
  REGULAR_POLYGON: 'regularPolygon',
  PARALLELOGRAM: 'parallelogram',

  CIRCLE: 'circle',
  RADIUS_CIRCLE: 'radiusCircle',
  CIRCUMCIRCLE: 'circumcircle',
  INCIRCLE: 'incircle',
  SEMICIRCLE: 'semicircle',
  ARC: 'arc',
  SECTOR: 'sector',

  ANGLE_SIZE: 'angleSize',
  RIGHT_ANGLE: 'rightAngle',
  EQUAL_MARKS: 'equalMarks',
  LENGTH: 'length',
  AREA: 'area',
  SLOPE: 'slope',

  REFLECT_LINE: 'reflectLine',
  REFLECT_POINT: 'reflectPoint',
  ROTATE: 'rotate',
  TRANSLATE: 'translate',

  FUNCTION: 'function',
  ELLIPSE: 'ellipse',
  PARABOLA: 'parabola',
  HYPERBOLA: 'hyperbola',
  GRID: 'grid',

  /** Shades what is between two graphs. */
  REGION: 'region',
  /** Shades the inside of a circle or an ellipse. */
  INSIDE: 'inside',
  /** Makes a line dashed, or solid again. */
  DASH: 'dash',
};

/** Always visible in the toolbar. */
export const BASIC_TOOLS = [TOOL.MOVE, TOOL.PENCIL, TOOL.TEXT];

/** Each group is one button that opens its tools. The keys are also the names of their labels. */
export const TOOL_GROUPS = {
  points: [TOOL.POINT, TOOL.POINT_ON, TOOL.INTERSECTION, TOOL.MIDPOINT],
  lines: [
    TOOL.SEGMENT,
    TOOL.LINE,
    TOOL.RAY,
    TOOL.VECTOR,
    TOOL.ANGLE,
    TOOL.PERPENDICULAR,
    TOOL.PARALLEL,
    TOOL.ANGLE_BISECTOR,
    TOOL.PERPENDICULAR_BISECTOR,
    TOOL.TANGENT,
  ],
  shapes: [TOOL.TRIANGLE, TOOL.POLYGON, TOOL.REGULAR_POLYGON, TOOL.PARALLELOGRAM],
  circles: [
    TOOL.CIRCLE,
    TOOL.RADIUS_CIRCLE,
    TOOL.CIRCUMCIRCLE,
    TOOL.INCIRCLE,
    TOOL.SEMICIRCLE,
    TOOL.ARC,
    TOOL.SECTOR,
  ],
  marks: [
    TOOL.ANGLE_SIZE,
    TOOL.RIGHT_ANGLE,
    TOOL.EQUAL_MARKS,
    TOOL.LENGTH,
    TOOL.AREA,
    TOOL.SLOPE,
  ],
  transformations: [TOOL.REFLECT_LINE, TOOL.REFLECT_POINT, TOOL.ROTATE, TOOL.TRANSLATE],
  curves: [TOOL.FUNCTION, TOOL.ELLIPSE, TOOL.PARABOLA, TOOL.HYPERBOLA, TOOL.GRID],
  shading: [TOOL.REGION, TOOL.INSIDE, TOOL.DASH],
};

/** Only for drawing the pictures of lessons, not on the blackboard of students. */
export const PICTURE_TOOLS = TOOL_GROUPS.shading;

/**
 * What the drawing consists of. Most tools make an item with the name of the tool, and these are
 * the other ones. An item knows its `parents`, the IDs of the items that it is built on.
 */
export const ITEM = {
  ...TOOL,
  STROKE: 'stroke',
  /** The x-axis or the y-axis of the grid */
  AXIS: 'axis',
  /** A point that stays on a line or curve */
  GLIDER: 'glider',
  /** A corner of a regular polygon */
  CORNER: 'corner',
  /** The arc between the sides of an angle */
  ANGLE_ARC: 'angleArc',
  /** The inside of a polygon */
  FILL: 'fill',
  /** A point or line that was reflected, rotated or moved */
  POINT_IMAGE: 'pointImage',
  LINE_IMAGE: 'lineImage',
};

const POINTS = [
  ITEM.POINT,
  ITEM.GLIDER,
  ITEM.INTERSECTION,
  ITEM.MIDPOINT,
  ITEM.CORNER,
  ITEM.POINT_IMAGE,
];
const SEGMENTS = [ITEM.SEGMENT, ITEM.VECTOR];
/** Lines that aren't defined by points on them */
const DERIVED_LINES = [
  ITEM.AXIS,
  ITEM.PERPENDICULAR,
  ITEM.PARALLEL,
  ITEM.PERPENDICULAR_BISECTOR,
  ITEM.TANGENT,
  ITEM.LINE_IMAGE,
];
const LINES = [...SEGMENTS, ITEM.LINE, ITEM.RAY, ITEM.ANGLE_BISECTOR, ...DERIVED_LINES];
const CIRCLES = [ITEM.CIRCLE, ITEM.RADIUS_CIRCLE, ITEM.CIRCUMCIRCLE, ITEM.INCIRCLE];
const CONICS = [ITEM.ELLIPSE, ITEM.PARABOLA, ITEM.HYPERBOLA];
const ARCS = [ITEM.SEMICIRCLE, ITEM.ARC, ITEM.SECTOR];

/** Groups of items that behave in the same way. */
export const KIND = {
  POINTS,
  LINES,
  DERIVED_LINES,
  /** Drawn counterclockwise, so a reflection changes the order of their points */
  TURNING: ARCS,
  /** Areas. A line on them is chosen first. */
  AREAS: [ITEM.FILL, ITEM.REGION, ITEM.INSIDE],
  SHADES: [ITEM.REGION, ITEM.INSIDE],
  /** They have a place of their own, which changes when they are dragged. */
  MOVABLE: [ITEM.POINT, ITEM.GLIDER, ITEM.TEXT],
};

/**
 * Always on the blackboard, but only visible with the grid. They aren't a part of the drawing, so
 * they can't be erased, and their IDs are never used for something else.
 */
export const AXES = [
  { id: -1, group: -1, type: ITEM.AXIS, parents: [], direction: [1, 0] },
  { id: -2, group: -2, type: ITEM.AXIS, parents: [], direction: [0, 1] },
];

/** What can be chosen in a step of a tool: any of these items. */
export const PICK = {
  /** Also makes a new point where there is none. */
  POINT: POINTS,
  SEGMENT: SEGMENTS,
  LINE: LINES,
  PATH: [...LINES, ...CIRCLES, ...CONICS, ...ARCS, ITEM.FUNCTION],
  CURVE: [...CIRCLES, ...CONICS, ITEM.FUNCTION],
  AREA: [ITEM.FILL, ...CIRCLES, ITEM.SECTOR],
  ROUND: [...CIRCLES, ITEM.ELLIPSE],
  FIGURE: [...POINTS, ...LINES, ...CIRCLES, ...CONICS, ...ARCS, ITEM.ANGLE_ARC, ITEM.FILL],
};

/** The values that some tools need, typed next to the hint. */
export const INPUT = {
  SIDES: { type: 'number', initial: 6, min: 3, max: 20, step: 1 },
  RADIUS: { type: 'number', initial: 2, min: 0.1, max: 100, step: 'any' },
  ANGLE: { type: 'number', initial: 60, min: -360, max: 360, step: 'any' },
  MARKS: { type: 'number', initial: 1, min: 1, max: 4, step: 1 },
  EXPRESSION: { type: 'text', initial: 'x^2' },
};

const { POINT, SEGMENT, LINE, PATH, CURVE, AREA, ROUND, FIGURE } = PICK;

/** What each tool needs, in this order. The basic tools and the grid work differently. */
export const TOOL_STEPS = {
  [TOOL.POINT]: { picks: [POINT] },
  [TOOL.POINT_ON]: { picks: [PATH] },
  [TOOL.INTERSECTION]: { picks: [PATH, PATH] },
  [TOOL.MIDPOINT]: { picks: [POINT, POINT] },

  [TOOL.SEGMENT]: { picks: [POINT, POINT] },
  [TOOL.LINE]: { picks: [POINT, POINT] },
  [TOOL.RAY]: { picks: [POINT, POINT] },
  [TOOL.VECTOR]: { picks: [POINT, POINT] },
  [TOOL.ANGLE]: { picks: [POINT, POINT, POINT] },
  [TOOL.PERPENDICULAR]: { picks: [LINE, POINT] },
  [TOOL.PARALLEL]: { picks: [LINE, POINT] },
  [TOOL.ANGLE_BISECTOR]: { picks: [POINT, POINT, POINT] },
  [TOOL.PERPENDICULAR_BISECTOR]: { picks: [POINT, POINT] },
  [TOOL.TANGENT]: { picks: [CURVE, POINT] },

  [TOOL.TRIANGLE]: { picks: [POINT, POINT, POINT] },
  /** Any number of points, until the first one is chosen again */
  [TOOL.POLYGON]: { picks: [POINT, POINT, POINT], isOpen: true },
  [TOOL.REGULAR_POLYGON]: { picks: [POINT, POINT], input: INPUT.SIDES },
  [TOOL.PARALLELOGRAM]: { picks: [POINT, POINT, POINT] },

  [TOOL.CIRCLE]: { picks: [POINT, POINT] },
  [TOOL.RADIUS_CIRCLE]: { picks: [POINT], input: INPUT.RADIUS },
  [TOOL.CIRCUMCIRCLE]: { picks: [POINT, POINT, POINT] },
  [TOOL.INCIRCLE]: { picks: [POINT, POINT, POINT] },
  [TOOL.SEMICIRCLE]: { picks: [POINT, POINT] },
  [TOOL.ARC]: { picks: [POINT, POINT, POINT] },
  [TOOL.SECTOR]: { picks: [POINT, POINT, POINT] },

  [TOOL.ANGLE_SIZE]: { picks: [POINT, POINT, POINT] },
  [TOOL.RIGHT_ANGLE]: { picks: [POINT, POINT, POINT] },
  [TOOL.EQUAL_MARKS]: { picks: [SEGMENT], input: INPUT.MARKS },
  [TOOL.LENGTH]: { picks: [SEGMENT] },
  [TOOL.AREA]: { picks: [AREA] },
  [TOOL.SLOPE]: { picks: [LINE] },

  [TOOL.REFLECT_LINE]: { picks: [FIGURE, LINE] },
  [TOOL.REFLECT_POINT]: { picks: [FIGURE, POINT] },
  [TOOL.ROTATE]: { picks: [FIGURE, POINT], input: INPUT.ANGLE },
  [TOOL.TRANSLATE]: { picks: [FIGURE, POINT, POINT] },

  /** Drawn with a button, without choosing anything on the blackboard */
  [TOOL.FUNCTION]: { picks: [], input: INPUT.EXPRESSION },
  [TOOL.ELLIPSE]: { picks: [POINT, POINT, POINT] },
  [TOOL.PARABOLA]: { picks: [POINT, LINE] },
  [TOOL.HYPERBOLA]: { picks: [POINT, POINT, POINT] },

  [TOOL.REGION]: { picks: [] },
  [TOOL.INSIDE]: { picks: [ROUND] },
};

/**
 * Tools whose items can be typed exactly while drawing a picture. The names of the fields are also
 * the names of the values of the item. Without a value that isn't required, there is no limit.
 */
export const EXACT_FIELDS = {
  [TOOL.POINT]: [
    { name: 'x', isRequired: true },
    { name: 'y', isRequired: true },
  ],
  [TOOL.FUNCTION]: [
    { name: 'value', isFunction: true, isRequired: true, initial: INPUT.EXPRESSION.initial },
    { name: 'from' },
    { name: 'to' },
  ],
  [TOOL.REGION]: [
    { name: 'lower', isFunction: true, initial: '0' },
    { name: 'upper', isFunction: true, initial: INPUT.EXPRESSION.initial },
    { name: 'from' },
    { name: 'to' },
  ],
};

export const POINT_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Added to the name of a reflected, rotated or moved point */
export const IMAGE_MARK = '′';

/** Colors are names of custom properties in tokens.css. */
export const BOARD_COLOR = {
  FIGURE: '--color-ink',
  MARK: '--color-accent',
  GRID: '--color-line',
  AXIS: '--color-ink-soft',
  FRAME: '--color-incorrect',
};

/** The blackboard next to the questions. The smallest widths are in pixels. */
export const BOARD_SIDE = {
  MAIN_MIN: MIN_PAGE_WIDTH,
  /** When it is made much narrower than this, it is hidden. */
  SIDE_MIN: 350,
  /** In percent */
  SIDE_DEFAULT: 50,
  STORAGE_KEY: 'blackboard-width',
};

/** Sizes on the screen, in pixels. */
export const BOARD_SIZE = {
  /** The length of 1 at the start */
  UNIT: 50,
  LINE: 2,
  MARK: 1.5,
  POINT: 3,
  POINT_LABEL_OFFSET: [8, 10],
  LABEL_FONT: 18,
  TEXT_FONT: 20,
  ERASER: 12,
  /** Moving less than this is a click. */
  DRAG: 8,
  /** The shortest piece of a free drawing */
  STROKE_STEP: 2,
  /** Of the marks on an axis without grid lines */
  TICK: 10,
};

/** How near a click has to be to an item, in pixels. Fingers are less exact. */
export const BOARD_PRECISION = { mouse: 6, pen: 8, touch: 18 };

/** The grid has a line every 1, 2, 5, 10, … (or 0.5, 0.2, …), at least so many pixels apart. */
export const GRID = { STEPS: [1, 2, 5, 10], MIN_DISTANCE: 40 };

/** On a number line, the marks can be nearer, and the numbers are exactly under them. */
export const NUMBER_LINE = {
  MIN_DISTANCE: 24,
  LABEL: { anchorX: 'middle', offset: [0, -16] },
};

/** How near a point has to be to an axis or a crossing of the grid to stick to it, in pixels. */
export const GRID_PULL = { mouse: 10, pen: 10, touch: 18 };

/** While Shift is held, lines are drawn at multiples of this angle, in degrees. */
export const SHIFT_ANGLE = 45;

export const BOARD_ZOOM = { MIN: 0.1, MAX: 10 };

/** Sizes that change with the zoom, in units of the blackboard. */
export const MARK_SIZE = {
  ANGLE: 0.6,
  ANGLE_LABEL: 1.05,
  RIGHT_ANGLE: 0.35,
  EQUAL: 0.18,
  EQUAL_GAP: 0.12,
  LABEL: 0.35,
};

/** Which axes are shown. The x-axis alone is a number line. */
export const AXES_SHOWN = { NONE: 'none', X: 'x', BOTH: 'both' };

/** A style of JSXGraph: short dashes */
export const DASHED = 2;
/** The layer of JSXGraph for areas, below all lines */
export const AREA_LAYER = 3;
/** In how many parts the edge of a shaded area is divided */
export const SHADE_STEPS = 240;

export const FILL_OPACITY = 0.1;
/** Digits after the point in lengths, areas, angles and slopes */
export const MEASURE_DECIMALS = 2;

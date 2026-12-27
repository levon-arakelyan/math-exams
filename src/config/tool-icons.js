import { TOOL } from './blackboard.js';

export const ICON_SIZE = 24;
export const ICON_DOT = 2.2;

/**
 * Pictures of the geometry tools, in a square of ICON_SIZE. `lines` is what the tool makes, `given`
 * what it starts from (lighter), and `dots` are points.
 */
export const TOOL_PICTURES = {
  [TOOL.POINT]: { dots: [[12, 12]] },
  [TOOL.POINT_ON]: { given: 'M3 18L21 6', dots: [[12, 12]] },
  [TOOL.INTERSECTION]: { given: 'M4 5L20 19M4 19L20 5', dots: [[12, 12]] },
  [TOOL.MIDPOINT]: { given: 'M4 18L20 6M4 14v8M20 2v8', dots: [[12, 12]] },

  [TOOL.SEGMENT]: { lines: 'M5 18L19 6', dots: [[5, 18], [19, 6]] },
  [TOOL.LINE]: { lines: 'M2 20.6L22 3.4', dots: [[8, 15.4], [16, 8.6]] },
  [TOOL.RAY]: { lines: 'M5 18L22 3.4', dots: [[5, 18], [14, 10.3]] },
  [TOOL.VECTOR]: { lines: 'M4 19L20 5M13 5h7v7' },
  [TOOL.ANGLE]: { lines: 'M17 3L4 20H22M13 20A9 9 0 0 0 9.7 13' },
  [TOOL.PERPENDICULAR]: { given: 'M2 19H22', lines: 'M12 3V19M12 15h4v4' },
  [TOOL.PARALLEL]: { given: 'M2 20L16 4', lines: 'M8 20L22 4' },
  [TOOL.ANGLE_BISECTOR]: { given: 'M20 4L4 20H22', lines: 'M4 20L22 12.5' },
  [TOOL.PERPENDICULAR_BISECTOR]: { given: 'M4 15H20', lines: 'M12 3V22M7 13v4M17 13v4' },
  [TOOL.TANGENT]: { given: 'M4 14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', lines: 'M2 7H22', dots: [[11, 7]] },

  [TOOL.TRIANGLE]: { lines: 'M12 4L21 20H3Z' },
  [TOOL.POLYGON]: { lines: 'M5 6L15 3L21 12L13 21L4 17Z' },
  [TOOL.REGULAR_POLYGON]: { lines: 'M7.5 4.2h9L21 12l-4.5 7.8h-9L3 12Z' },
  [TOOL.PARALLELOGRAM]: { lines: 'M8 6H22L16 18H2Z' },

  [TOOL.CIRCLE]: { lines: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', dots: [[12, 12], [21, 12]] },
  [TOOL.RADIUS_CIRCLE]: { lines: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M12 12H21', dots: [[12, 12]] },
  [TOOL.CIRCUMCIRCLE]: { given: 'M12 3L19.8 16.5H4.2Z', lines: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0' },
  [TOOL.INCIRCLE]: { given: 'M12 2L22 20H2Z', lines: 'M6.4 14a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0 -11.2 0' },
  [TOOL.SEMICIRCLE]: { lines: 'M3 17a9 9 0 0 1 18 0', dots: [[3, 17], [21, 17]] },
  [TOOL.ARC]: { given: 'M20 19H5L12 5', lines: 'M20 19A15 15 0 0 0 12 5.6', dots: [[5, 19]] },
  [TOOL.SECTOR]: { lines: 'M20 19H5L12 5.6A15 15 0 0 1 20 19Z' },

  [TOOL.ANGLE_SIZE]: {
    given: 'M14 4L3 20H21',
    lines: 'M12 20A9 9 0 0 0 8.5 12.5M18 8.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
  },
  [TOOL.RIGHT_ANGLE]: { given: 'M4 3V20H21', lines: 'M4 12H12V20' },
  [TOOL.EQUAL_MARKS]: { given: 'M2 12H22', lines: 'M10 7V17M14 7V17' },
  [TOOL.LENGTH]: { lines: 'M3 12H21M3 7V17M21 7V17M7 9L3 12L7 15M17 9L21 12L17 15' },
  [TOOL.AREA]: { given: 'M4 4H20V20H4Z', lines: 'M4 12L12 4M4 20L20 4M12 20L20 12' },
  [TOOL.SLOPE]: { given: 'M2 20L22 5', lines: 'M7 16.2H18V8' },

  [TOOL.REFLECT_LINE]: { given: 'M12 2V22M9 6V18L2 18Z', lines: 'M15 6V18L22 18Z' },
  [TOOL.REFLECT_POINT]: { given: 'M9 14V21H2Z', lines: 'M15 10V3H22Z', dots: [[12, 12]] },
  [TOOL.ROTATE]: { lines: 'M5 9A8.5 8.5 0 1 1 4 15M5 3V9H11', dots: [[12, 13]] },
  [TOOL.TRANSLATE]: { given: 'M2 21V13H10V21Z', lines: 'M14 11V3H22V11ZM6 9L11 4M7.5 4H11V7.5' },

  [TOOL.FUNCTION]: { given: 'M12 2V22M2 18H22', lines: 'M5 3C7 23 17 23 19 3' },
  [TOOL.ELLIPSE]: { lines: 'M2 12a10 6 0 1 0 20 0a10 6 0 1 0 -20 0', dots: [[7, 12], [17, 12]] },
  [TOOL.PARABOLA]: { given: 'M2 21H22', lines: 'M4 3C7 23 17 23 20 3', dots: [[12, 10]] },
  [TOOL.HYPERBOLA]: { lines: 'M4 3C10 9 10 15 4 21M20 3C14 9 14 15 20 21' },
  [TOOL.REGION]: { given: 'M3 20H21', lines: 'M4 6C9 2 14 12 20 5V20H4ZM8 20V6M12 20V9M16 20V9' },
  [TOOL.INSIDE]: { lines: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M4 16L16 4M7 19.5L19.5 7M12.5 21L21 12.5' },
  [TOOL.DASH]: { lines: 'M3 20L7 16M10 13L14 9M17 6L21 2' },
  [TOOL.GRID]: { lines: 'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21' },
};

import { ATESTAVORUM_ID } from './atestavorum.js';
import { MIASNAKAN_ID } from './exams.js';

/**
 * The topics of each exam, by category, in reading order. `category` is a key of `categories` and
 * `topics` holds IDs from topics.js. Each topic is in one category of an exam. The names of
 * the categories follow the exam: its official parts for SAT and ACT, its sections for Միասնական.
 */
const SAT_GROUPS = [
  {
    category: 'algebra',
    topics: [
      'linear-equations',
      'linear-functions',
      'systems-equations',
      'linear-inequalities',
      'text-to-equations',
    ],
  },
  {
    category: 'advanced-math',
    topics: [
      'powers-roots',
      'polynomials',
      'rational-expressions',
      'radicals-exponents',
      'quadratic-equations',
      'absolute-value-equations',
      'rational-radical-equations',
      'exponential-logarithmic-equations',
      'parameter-equations',
      'function-basics',
      'quadratic-functions',
      'exponential-logarithmic-functions',
      'graph-transformations',
      'function-properties',
      'geometric-progressions',
    ],
  },
  {
    category: 'data-analysis',
    topics: [
      'ratios-rates-units',
      'percentages',
      'mean-median',
      'data-spread',
      'scatterplots',
      'probability',
      'statistical-inference',
    ],
  },
  {
    category: 'geometry-trigonometry',
    topics: [
      'lines-angles',
      'triangles',
      'quadrilaterals-polygons',
      'circles',
      'prisms',
      'pyramids',
      'round-solids',
      'coordinates-distance',
      'right-triangle-trigonometry',
    ],
  },
];

const ACT_GROUPS = [
  {
    category: 'number-quantity',
    topics: [
      'divisibility',
      'fractions-decimals',
      'powers-roots',
      'radicals-exponents',
      'complex-numbers',
      'vectors',
      'matrices',
    ],
  },
  {
    category: 'algebra',
    topics: [
      'linear-equations',
      'systems-equations',
      'quadratic-equations',
      'absolute-value-equations',
      'rational-radical-equations',
      'parameter-equations',
      'linear-inequalities',
      'quadratic-rational-inequalities',
      'absolute-value-inequalities',
      'polynomials',
      'rational-expressions',
    ],
  },
  {
    category: 'functions',
    topics: [
      'function-basics',
      'linear-functions',
      'composite-inverse-functions',
      'quadratic-functions',
      'graph-transformations',
      'function-properties',
      'exponential-logarithmic-functions',
      'logarithms',
      'exponential-logarithmic-equations',
      'trigonometric-graphs',
      'arithmetic-progressions',
      'geometric-progressions',
    ],
  },
  {
    category: 'geometry',
    topics: [
      'lines-angles',
      'triangles',
      'quadrilaterals-polygons',
      'circles',
      'inscribed-circumscribed',
      'prisms',
      'pyramids',
      'round-solids',
      'coordinates-distance',
      'right-triangle-trigonometry',
      'unit-circle',
      'trigonometric-identities',
      'trigonometric-equations',
      'inverse-trigonometry',
    ],
  },
  {
    category: 'statistics-probability',
    topics: [
      'mean-median',
      'data-spread',
      'scatterplots',
      'probability',
      'counting',
      'sets',
    ],
  },
  {
    category: 'essential-skills',
    topics: [
      'ratios-rates-units',
      'percentages',
      'text-to-equations',
      'motion',
      'work',
      'mixtures',
    ],
  },
];

/** Միասնական has its own lessons for its whole book. */
const MIASNAKAN_GROUPS = [
  {
    category: 'mia-numbers',
    topics: [
      'mia-numbers-line',
      'mia-arithmetic-operations',
      'mia-mean',
    ],
  },
  {
    category: 'mia-divisibility',
    topics: [
      'mia-divisibility-rules',
      'mia-primes-divisors',
      'mia-gcd-lcm',
      'mia-division-remainder',
    ],
  },
  {
    category: 'mia-integer-properties',
    topics: [
      'mia-last-digit',
      'mia-parity-consecutive',
      'mia-perfect-squares',
    ],
  },
  {
    category: 'mia-fractions-percents',
    topics: [
      'mia-fractions',
      'mia-fractions-with-n',
      'mia-percentages',
      'mia-ratios',
    ],
  },
  {
    category: 'mia-expressions',
    topics: [
      'mia-integer-powers',
      'mia-polynomials',
      'mia-rational-expressions',
      'mia-roots',
      'mia-rational-exponents',
      'mia-modulus-expressions',
      'mia-logarithm-basics',
      'mia-logarithm-base-change',
    ],
  },
  {
    category: 'mia-trig-expressions',
    topics: [
      'mia-trig-values',
      'mia-trig-identities',
      'mia-trig-formulas',
      'mia-inverse-trig',
    ],
  },
  {
    category: 'mia-equations',
    topics: [
      'mia-linear-equations',
      'mia-quadratic-vieta',
      'mia-higher-rational-equations',
      'mia-modulus-equations',
      'mia-irrational-equations',
      'mia-exponential-equations',
      'mia-logarithmic-equations',
      'mia-estimation-method',
      'mia-systems-unions',
    ],
  },
  {
    category: 'mia-trig-equations',
    topics: [
      'mia-trig-equation-solving',
      'mia-trig-root-selection',
    ],
  },
  {
    category: 'mia-inequalities',
    topics: [
      'mia-linear-inequalities',
      'mia-quadratic-inequalities',
      'mia-rational-inequalities',
      'mia-modulus-inequalities',
      'mia-irrational-inequalities',
      'mia-exponential-inequalities',
      'mia-logarithmic-inequalities',
    ],
  },
  {
    category: 'mia-progressions',
    topics: [
      'mia-arithmetic-progression-terms',
      'mia-arithmetic-progression-sum',
      'mia-geometric-progression-terms',
      'mia-geometric-progression-sum',
      'mia-mixed-progressions',
    ],
  },
  {
    category: 'mia-word-problems',
    topics: [
      'mia-word-equations',
      'mia-stock-consumption',
      'mia-motion-road',
      'mia-motion-river',
      'mia-motion-special',
      'mia-work-joint',
      'mia-work-productivity',
      'mia-mixtures',
    ],
  },
  {
    category: 'mia-functions-graphs',
    topics: [
      'mia-function-domain',
      'mia-function-range',
      'mia-function-values-graph',
      'mia-function-zeros-sign',
      'mia-graph-intersections',
      'mia-graph-transformations',
    ],
  },
  {
    category: 'mia-function-properties',
    topics: [
      'mia-even-odd',
      'mia-periodic-functions',
      'mia-composite-functions',
      'mia-monotonic-functions',
      'mia-function-extremum-without-derivative',
    ],
  },
  {
    category: 'mia-parameters',
    topics: [
      'mia-parameter-quadratic',
      'mia-parameter-modulus',
      'mia-parameter-irrational',
      'mia-parameter-exp-log',
      'mia-parameter-trig',
      'mia-parameter-systems',
      'mia-parameter-inequalities-quadratic',
      'mia-parameter-inequalities-irrational-exp',
      'mia-parameter-inequalities-intervals',
    ],
  },
  {
    category: 'mia-derivative',
    topics: [
      'mia-derivative-rules',
      'mia-tangent-line',
      'mia-monotonicity-derivative',
      'mia-extrema',
      'mia-max-min-derivative',
    ],
  },
  {
    category: 'mia-triangles',
    topics: [
      'mia-segments-angles',
      'mia-right-triangle',
      'mia-isosceles-triangle',
      'mia-triangle-lines',
      'mia-plane-area',
      'mia-sine-cosine-laws',
      'mia-similarity',
    ],
  },
  {
    category: 'mia-quadrilaterals',
    topics: [
      'mia-parallelogram',
      'mia-rhombus-rectangle-square',
      'mia-trapezoid',
    ],
  },
  {
    category: 'mia-circles',
    topics: [
      'mia-circle-angles',
      'mia-chords-tangents',
      'mia-two-circles',
      'mia-triangle-circles',
      'mia-right-triangle-circles',
      'mia-quadrilateral-circles',
      'mia-trapezoid-circles',
      'mia-polygons-disk',
    ],
  },
  {
    category: 'mia-space-lines-planes',
    topics: [
      'mia-space-relations',
      'mia-space-angles',
      'mia-dihedral-angle',
      'mia-space-distances',
    ],
  },
  {
    category: 'mia-polyhedra',
    topics: [
      'mia-prism',
      'mia-oblique-prism',
      'mia-cuboid',
      'mia-regular-pyramid',
      'mia-irregular-pyramid',
      'mia-polyhedra-sections',
    ],
  },
  {
    category: 'mia-round-solids',
    topics: [
      'mia-cylinder',
      'mia-cone',
      'mia-sphere',
      'mia-sphere-with-solids',
      'mia-rotation-solids',
    ],
  },
  {
    category: 'mia-coordinates-vectors',
    topics: [
      'mia-coordinate-points',
      'mia-coordinate-lines-circles',
      'mia-vectors-operations',
      'mia-dot-product',
      'mia-space-coordinates',
    ],
  },
  {
    category: 'mia-combinatorics',
    topics: [
      'mia-sets',
      'mia-multiplication-rule',
      'mia-permutations',
      'mia-combinations',
      'mia-combinatorics-formulas',
    ],
  },
];

const ATESTAVORUM_GROUPS = [
  {
    category: 'arithmetic',
    topics: [
      'divisibility',
      'fractions-decimals',
      'powers-roots',
      'ratios-rates-units',
      'percentages',
    ],
  },
  {
    category: 'expressions',
    topics: [
      'polynomials',
      'rational-expressions',
      'radicals-exponents',
      'logarithms',
      'unit-circle',
      'trigonometric-identities',
      'inverse-trigonometry',
    ],
  },
  {
    category: 'equations',
    topics: [
      'linear-equations',
      'quadratic-equations',
      'absolute-value-equations',
      'rational-radical-equations',
      'exponential-logarithmic-equations',
      'trigonometric-equations',
      'systems-equations',
      'parameter-equations',
    ],
  },
  {
    category: 'inequalities',
    topics: [
      'linear-inequalities',
      'quadratic-rational-inequalities',
      'absolute-value-inequalities',
      'radical-exponential-logarithmic-inequalities',
    ],
  },
  {
    category: 'word-problems',
    topics: [
      'text-to-equations',
      'motion',
      'work',
      'mixtures',
    ],
  },
  {
    category: 'progressions',
    topics: [
      'arithmetic-progressions',
      'geometric-progressions',
      'recurrence-sequences',
    ],
  },
  {
    category: 'functions',
    topics: [
      'function-basics',
      'linear-functions',
      'quadratic-functions',
      'exponential-logarithmic-functions',
      'trigonometric-graphs',
      'function-properties',
      'graph-transformations',
      'composite-inverse-functions',
      'derivatives',
    ],
  },
  {
    category: 'plane-geometry',
    topics: [
      'lines-angles',
      'triangles',
      'right-triangle-trigonometry',
      'quadrilaterals-polygons',
      'circles',
      'inscribed-circumscribed',
    ],
  },
  {
    category: 'solid-geometry',
    topics: [
      'prisms',
      'pyramids',
      'round-solids',
      'space-angles-distances',
    ],
  },
  {
    category: 'coordinates-vectors',
    topics: [
      'coordinates-distance',
      'vectors',
    ],
  },
  {
    category: 'combinatorics',
    topics: [
      'counting',
      'sets',
    ],
  },
  { category: 'integrals', topics: ['integrals'] },
  { category: 'limits', topics: ['limits'] },
  { category: 'complex-numbers', topics: ['complex-numbers'] },
  { category: 'statistics', topics: ['mean-median', 'data-spread'] },
];

/** By the ID of the exam. */
export const TOPIC_GROUPS = {
  sat: SAT_GROUPS,
  act: ACT_GROUPS,
  [MIASNAKAN_ID]: MIASNAKAN_GROUPS,
  [ATESTAVORUM_ID]: ATESTAVORUM_GROUPS,
};

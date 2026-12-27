import { ATESTAVORUM_ID } from './atestavorum.js';
import { MIASNAKAN_ID } from './exams.js';

/**
 * The topics of each exam, by category, in reading order. `category` is a key of `categories` and
 * `topics` holds IDs from topics.js. A topic can be in several categories of an exam. The names of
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
      'linear-functions',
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

/** What Միասնական and Ատեստավորում share. */
const ARMENIAN_GROUPS = [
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
      'trigonometric-equations',
      'parameter-equations',
    ],
  },
  {
    category: 'word-problems',
    topics: [
      'text-to-equations',
      'motion',
      'work',
      'mixtures',
      'percentages',
    ],
  },
  {
    category: 'progressions',
    topics: [
      'arithmetic-progressions',
      'geometric-progressions',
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
      'linear-functions',
      'circles',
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
];

/** The shared categories with more topics. `added` lists these by category. */
const extendArmenianGroups = (added) =>
  ARMENIAN_GROUPS.map(({ category, topics }) => ({
    category,
    topics: [...topics, ...(added[category] ?? [])],
  }));

const MIASNAKAN_GROUPS = extendArmenianGroups({ arithmetic: ['mean-median'] });

const ATESTAVORUM_GROUPS = [
  ...extendArmenianGroups({ progressions: ['recurrence-sequences'] }),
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

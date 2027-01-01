import { TESTS_TAB } from './created-tests.js';
import { QUESTION_TYPE } from './tests.js';

/** The tests for teachers that are made from the question bank */

const { CHOICE, SHORT } = QUESTION_TYPE;

/** With options, and with a typed answer. A test has them in this order. */
export const PAPER_TYPES = [CHOICE, SHORT];

/** How many questions of each type a whole test has at first, as in 2026. The user can change it. */
export const DEFAULT_SPLIT = { [CHOICE]: 45, [SHORT]: 15 };

export const PAPER_CREATION = {
  /**
   * How far chance can move a category from its share in the real tests, in questions. With 0 all new tests
   * would have the same number of questions about it.
   */
  CHANCE: 1,
  /**
   * A category gets no more questions once it has so many above its share. Without this, the last tests
   * before the questions run out would be only about a few categories.
   */
  MAX_SURPLUS: 2,
  /** How many questions the numbers in CATEGORY_SHARES are of: all those of the real tests 2022–2026. */
  SHARES_TOTAL: 300,
};

/** How many questions of the real tests are about each category */
export const CATEGORY_SHARES = {
  'mia-divisibility': 5,
  'mia-integer-properties': 8,
  'mia-fractions-percents': 6,
  'mia-expressions': 16,
  'mia-trig-expressions': 7,
  'mia-equations': 16,
  'mia-trig-equations': 4,
  'mia-inequalities': 16,
  'ate-progressions': 23,
  'mia-word-problems': 26,
  'mia-functions-graphs': 3,
  'mia-function-properties': 11,
  'mia-parameters': 27,
  'ate-derivative': 28,
  'mia-triangles': 13,
  'mia-quadrilaterals': 2,
  'mia-circles': 15,
  'mia-space-lines-planes': 8,
  'mia-polyhedra': 9,
  'mia-round-solids': 13,
  'mia-coordinates-vectors': 18,
  'ate-combinatorics': 22,
  'ate-complex': 4,
};

export const PAPER_SELECTION = {
  /** The suggested time for one question, in seconds, the same as in the real tests */
  SECONDS: 180,
  MAX_QUESTIONS: 100,
  /** At first nothing is chosen. With a `number` it is only one question. */
  PLACE: { category: '', topicId: '', number: '' },
};

/** What the ID of a question in the bank is made of, as in ATB-mia-ratios-7 */
export const PAPER_ID = { PREFIX: 'ATB', SEPARATOR: '-' };

/**
 * The address of a created test holds its minutes and the numbers of its questions as one large number.
 * Changing any of this breaks the shared links.
 */
export const PAPER_CODE = {
  /** The place of a topic in TOPICS and the number of a question in it are smaller than these. */
  TOPICS_LIMIT: 256,
  QUESTIONS_LIMIT: 32,
  /**
   * The topics by the numbers that the codes have for them. Never move or remove one, and add new ones
   * only at the end. The order on the page is in the structure of the topics.
   */
  TOPICS: [
    'mia-divisibility-rules',
    'mia-primes-divisors',
    'mia-gcd-lcm',
    'mia-division-remainder',
    'mia-last-digit',
    'mia-parity-consecutive',
    'mia-fractions-with-n',
    'mia-percentages',
    'mia-ratios',
    'mia-polynomials',
    'mia-rational-expressions',
    'mia-roots',
    'mia-rational-exponents',
    'mia-modulus-expressions',
    'mia-logarithm-basics',
    'mia-logarithm-base-change',
    'mia-trig-values',
    'mia-trig-formulas',
    'mia-inverse-trig',
    'mia-quadratic-vieta',
    'mia-modulus-equations',
    'mia-irrational-equations',
    'mia-exponential-equations',
    'mia-logarithmic-equations',
    'mia-systems-unions',
    'mia-trig-equation-solving',
    'mia-trig-root-selection',
    'mia-rational-inequalities',
    'mia-modulus-inequalities',
    'mia-irrational-inequalities',
    'mia-exponential-inequalities',
    'mia-logarithmic-inequalities',
    'mia-arithmetic-progression-terms',
    'mia-arithmetic-progression-sum',
    'mia-geometric-progression-terms',
    'mia-geometric-progression-sum',
    'mia-mixed-progressions',
    'ate-recurrence',
    'ate-sequence-limits',
    'mia-word-equations',
    'mia-motion-road',
    'mia-work-joint',
    'mia-work-productivity',
    'mia-function-domain',
    'mia-function-values-graph',
    'mia-function-zeros-sign',
    'mia-graph-intersections',
    'mia-graph-transformations',
    'mia-even-odd',
    'mia-periodic-functions',
    'mia-composite-functions',
    'mia-function-extremum-without-derivative',
    'mia-parameter-quadratic',
    'mia-parameter-modulus',
    'mia-parameter-systems',
    'mia-parameter-inequalities-quadratic',
    'mia-parameter-inequalities-irrational-exp',
    'mia-derivative-rules',
    'mia-tangent-line',
    'mia-monotonicity-derivative',
    'mia-extrema',
    'mia-max-min-derivative',
    'ate-integrals',
    'mia-right-triangle',
    'mia-triangle-lines',
    'mia-plane-area',
    'mia-sine-cosine-laws',
    'mia-similarity',
    'mia-parallelogram',
    'mia-trapezoid',
    'mia-chords-tangents',
    'mia-triangle-circles',
    'mia-right-triangle-circles',
    'mia-quadrilateral-circles',
    'mia-trapezoid-circles',
    'mia-space-relations',
    'mia-space-angles',
    'mia-dihedral-angle',
    'mia-space-distances',
    'mia-prism',
    'mia-regular-pyramid',
    'mia-irregular-pyramid',
    'mia-polyhedra-sections',
    'mia-cylinder',
    'mia-cone',
    'mia-sphere-with-solids',
    'mia-rotation-solids',
    'mia-coordinate-points',
    'mia-coordinate-lines-circles',
    'mia-vectors-operations',
    'mia-dot-product',
    'mia-space-coordinates',
    'mia-sets',
    'mia-multiplication-rule',
    'mia-permutations',
    'mia-combinations',
    'mia-combinatorics-formulas',
    'ate-binomial',
    'ate-statistics',
    'ate-complex-numbers',
  ],
};

/** The tabs of this page, in its order */
export const PAPERS_TABS = [TESTS_TAB.REAL, TESTS_TAB.CREATED];

/** This page remembers its open tab apart from that of Միասնական. The tabs are in TESTS_TAB. */
export const PAPERS_TAB_KEY = 'atestavorum-tests-tab';

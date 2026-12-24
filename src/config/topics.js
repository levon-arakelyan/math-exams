/**
 * Groups for the filter of the Topics page, in menu order. Unused ones are not shown.
 * The first 11 are the skills of the Միասնական exam, without the one that combines equations and
 * inequalities. The last 4 hold what is left of the SAT and ACT skills.
 */
export const TOPIC_CATEGORIES = [
  'arithmetic',
  'expressions',
  'equations',
  'inequalities',
  'word-problems',
  'progressions',
  'functions',
  'plane-geometry',
  'solid-geometry',
  'coordinates-vectors',
  'combinatorics',
  'trigonometry',
  'statistics-probability',
  'complex-numbers',
  'matrices',
];

/**
 * The lessons of the Topics page, in reading order. `id` is the address (/topics/circles), the key
 * of the lesson in the files with the lessons, and the tag in the `topics` list of a question.
 * `category` is an ID from the list above. The names and summaries are in i18n/locales. `exams` lists the exams that have questions on the topic. `skills` lists, by exam, the
 * skills whose questions count for the topic when they have no `topics` list of their own.
 */
export const TOPICS = [
  {
    id: 'divisibility',
    category: 'arithmetic',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'fractions-decimals',
    category: 'arithmetic',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'powers-roots',
    category: 'arithmetic',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'ratios-rates-units',
    category: 'arithmetic',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['ratios-rates-proportions-units'], act: ['act-ratios-rates'] },
  },
  {
    id: 'percentages',
    category: 'arithmetic',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['percentages'], act: ['act-percentages'] },
  },
  {
    id: 'polynomials',
    category: 'expressions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'rational-expressions',
    category: 'expressions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'radicals-exponents',
    category: 'expressions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'logarithms',
    category: 'expressions',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'linear-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['linear-equations-one-variable'] },
  },
  {
    id: 'systems-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['systems-linear-equations'], act: ['act-systems'] },
  },
  {
    id: 'quadratic-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'absolute-value-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'rational-radical-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'exponential-logarithmic-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'parameter-equations',
    category: 'equations',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'linear-inequalities',
    category: 'inequalities',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['linear-inequalities'] },
  },
  {
    id: 'quadratic-rational-inequalities',
    category: 'inequalities',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'absolute-value-inequalities',
    category: 'inequalities',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'radical-exponential-logarithmic-inequalities',
    category: 'inequalities',
    exams: ['miasnakan'],
    skills: {},
  },
  {
    id: 'text-to-equations',
    category: 'word-problems',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'motion',
    category: 'word-problems',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'work',
    category: 'word-problems',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'mixtures',
    category: 'word-problems',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'arithmetic-progressions',
    category: 'progressions',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'geometric-progressions',
    category: 'progressions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'function-basics',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'linear-functions',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['linear-functions', 'linear-equations-two-variables'] },
  },
  {
    id: 'quadratic-functions',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'exponential-logarithmic-functions',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'graph-transformations',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'composite-inverse-functions',
    category: 'functions',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'function-properties',
    category: 'functions',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'derivatives',
    category: 'functions',
    exams: ['miasnakan'],
    skills: {},
  },
  {
    id: 'lines-angles',
    category: 'plane-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'triangles',
    category: 'plane-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'quadrilaterals-polygons',
    category: 'plane-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'circles',
    category: 'plane-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['circles'], act: ['act-circles'] },
  },
  {
    id: 'inscribed-circumscribed',
    category: 'plane-geometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'prisms',
    category: 'solid-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'pyramids',
    category: 'solid-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'round-solids',
    category: 'solid-geometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'space-angles-distances',
    category: 'solid-geometry',
    exams: ['miasnakan'],
    skills: {},
  },
  {
    id: 'coordinates-distance',
    category: 'coordinates-vectors',
    exams: ['sat', 'act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'vectors',
    category: 'coordinates-vectors',
    exams: ['act', 'miasnakan'],
    skills: { act: ['act-vectors'] },
  },
  {
    id: 'counting',
    category: 'combinatorics',
    exams: ['act', 'miasnakan'],
    skills: { act: ['act-counting'] },
  },
  {
    id: 'sets',
    category: 'combinatorics',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'right-triangle-trigonometry',
    category: 'trigonometry',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { sat: ['right-triangles-trigonometry'] },
  },
  {
    id: 'unit-circle',
    category: 'trigonometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'trigonometric-identities',
    category: 'trigonometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'trigonometric-graphs',
    category: 'trigonometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'trigonometric-equations',
    category: 'trigonometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'inverse-trigonometry',
    category: 'trigonometry',
    exams: ['act', 'miasnakan'],
    skills: {},
  },
  {
    id: 'mean-median',
    category: 'statistics-probability',
    exams: ['sat', 'act', 'miasnakan'],
    skills: { act: ['act-mean-median'] },
  },
  {
    id: 'data-spread',
    category: 'statistics-probability',
    exams: ['sat', 'act'],
    skills: { act: ['act-data-spread', 'act-charts'] },
  },
  {
    id: 'scatterplots',
    category: 'statistics-probability',
    exams: ['sat', 'act'],
    skills: { sat: ['two-variable-data'] },
  },
  {
    id: 'probability',
    category: 'statistics-probability',
    exams: ['sat', 'act'],
    skills: { sat: ['probability'], act: ['act-probability'] },
  },
  {
    id: 'statistical-inference',
    category: 'statistics-probability',
    exams: ['sat'],
    skills: { sat: ['inference-margin-of-error', 'statistical-claims'] },
  },
  {
    id: 'complex-numbers',
    category: 'complex-numbers',
    exams: ['act'],
    skills: { act: ['act-complex-numbers'] },
  },
  {
    id: 'matrices',
    category: 'matrices',
    exams: ['act'],
    skills: { act: ['act-matrices'] },
  },
];

export const findTopic = (id) => TOPICS.find((topic) => topic.id === id) ?? null;

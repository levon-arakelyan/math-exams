/**
 * The lessons of the Topics page. `id` is a part of the address (/sat/topics/circles), the key of
 * the lesson in the files with the lessons, and the tag in the `topics` list of a question. The
 * names and summaries are in i18n/locales, and the topics of each exam in exam-topics.js. `skills`
 * lists, by exam, the skills whose questions count for the topic when they have no `topics` list
 * of their own.
 */
export const TOPICS = [
  { id: 'divisibility' },
  { id: 'fractions-decimals' },
  { id: 'powers-roots' },
  {
    id: 'ratios-rates-units',
    skills: { sat: ['ratios-rates-proportions-units'], act: ['act-ratios-rates'] },
  },
  {
    id: 'percentages',
    skills: { sat: ['percentages'], act: ['act-percentages'] },
  },
  { id: 'polynomials' },
  { id: 'rational-expressions' },
  { id: 'radicals-exponents' },
  { id: 'logarithms' },
  {
    id: 'linear-equations',
    skills: { sat: ['linear-equations-one-variable'] },
  },
  {
    id: 'systems-equations',
    skills: { sat: ['systems-linear-equations'], act: ['act-systems'] },
  },
  { id: 'quadratic-equations' },
  { id: 'absolute-value-equations' },
  { id: 'rational-radical-equations' },
  { id: 'exponential-logarithmic-equations' },
  { id: 'parameter-equations' },
  {
    id: 'linear-inequalities',
    skills: { sat: ['linear-inequalities'] },
  },
  { id: 'quadratic-rational-inequalities' },
  { id: 'absolute-value-inequalities' },
  { id: 'radical-exponential-logarithmic-inequalities' },
  { id: 'text-to-equations' },
  { id: 'motion' },
  { id: 'work' },
  { id: 'mixtures' },
  { id: 'arithmetic-progressions' },
  { id: 'geometric-progressions' },
  { id: 'recurrence-sequences' },
  { id: 'limits' },
  { id: 'function-basics' },
  {
    id: 'linear-functions',
    skills: { sat: ['linear-functions', 'linear-equations-two-variables'] },
  },
  { id: 'quadratic-functions' },
  { id: 'exponential-logarithmic-functions' },
  { id: 'graph-transformations' },
  { id: 'composite-inverse-functions' },
  { id: 'function-properties' },
  { id: 'derivatives' },
  { id: 'integrals' },
  { id: 'lines-angles' },
  { id: 'triangles' },
  { id: 'quadrilaterals-polygons' },
  {
    id: 'circles',
    skills: { sat: ['circles'], act: ['act-circles'] },
  },
  { id: 'inscribed-circumscribed' },
  { id: 'prisms' },
  { id: 'pyramids' },
  { id: 'round-solids' },
  { id: 'space-angles-distances' },
  { id: 'coordinates-distance' },
  {
    id: 'vectors',
    skills: { act: ['act-vectors'] },
  },
  {
    id: 'counting',
    skills: { act: ['act-counting'] },
  },
  { id: 'sets' },
  {
    id: 'right-triangle-trigonometry',
    skills: { sat: ['right-triangles-trigonometry'] },
  },
  { id: 'unit-circle' },
  { id: 'trigonometric-identities' },
  { id: 'trigonometric-graphs' },
  { id: 'trigonometric-equations' },
  { id: 'inverse-trigonometry' },
  {
    id: 'mean-median',
    skills: { act: ['act-mean-median'] },
  },
  {
    id: 'data-spread',
    skills: { act: ['act-data-spread', 'act-charts'] },
  },
  {
    id: 'scatterplots',
    skills: { sat: ['two-variable-data'] },
  },
  {
    id: 'probability',
    skills: { sat: ['probability'], act: ['act-probability'] },
  },
  {
    id: 'statistical-inference',
    skills: { sat: ['inference-margin-of-error', 'statistical-claims'] },
  },
  {
    id: 'complex-numbers',
    skills: { act: ['act-complex-numbers'] },
  },
  {
    id: 'matrices',
    skills: { act: ['act-matrices'] },
  },
];

export const findTopic = (id) => TOPICS.find((topic) => topic.id === id) ?? null;

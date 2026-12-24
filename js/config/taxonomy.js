/** SAT Math domains and skills. IDs are stored in data/sat/questions.json, so never rename them. */
export const SAT_DOMAINS = [
  {
    id: 'algebra',
    name: 'Algebra',
    skills: [
      { id: 'linear-equations-one-variable', name: 'Linear equations in one variable' },
      { id: 'linear-functions', name: 'Linear functions' },
      { id: 'linear-equations-two-variables', name: 'Linear equations in two variables' },
      { id: 'systems-linear-equations', name: 'Systems of two linear equations in two variables' },
      { id: 'linear-inequalities', name: 'Linear inequalities in one or two variables' },
    ],
  },
  {
    id: 'advanced-math',
    name: 'Advanced Math',
    skills: [
      { id: 'nonlinear-functions', name: 'Nonlinear functions' },
      {
        id: 'nonlinear-equations-systems',
        name: 'Nonlinear equations in one variable and systems of equations in two variables',
      },
      { id: 'equivalent-expressions', name: 'Equivalent expressions' },
    ],
  },
  {
    id: 'geometry-trigonometry',
    name: 'Geometry & Trigonometry',
    skills: [
      { id: 'area-volume', name: 'Area and volume' },
      { id: 'lines-angles-triangles', name: 'Lines, angles, and triangles' },
      { id: 'right-triangles-trigonometry', name: 'Right triangles and trigonometry' },
      { id: 'circles', name: 'Circles' },
    ],
  },
  {
    id: 'problem-solving-data-analysis',
    name: 'Problem-Solving & Data Analysis',
    skills: [
      {
        id: 'ratios-rates-proportions-units',
        name: 'Ratios, rates, proportional relationships, and units',
      },
      { id: 'percentages', name: 'Percentages' },
      {
        id: 'one-variable-data',
        name: 'One-variable data: Distributions and measures of center and spread',
      },
      { id: 'two-variable-data', name: 'Two-variable data: Models and scatterplots' },
      { id: 'probability', name: 'Probability and conditional probability' },
      {
        id: 'inference-margin-of-error',
        name: 'Inference from sample statistics and margin of error',
      },
      {
        id: 'statistical-claims',
        name: 'Evaluating statistical claims: Observational studies and experiments',
      },
    ],
  },
];

/** ACT Math domains follow the ACT score report. IDs are stored in data/act/questions.json. */
export const ACT_DOMAINS = [
  {
    id: 'act-number-quantity',
    name: 'Number & Quantity',
    skills: [
      { id: 'act-exponents', name: 'Exponents and scientific notation' },
      { id: 'act-complex-numbers', name: 'Complex numbers' },
      { id: 'act-vectors', name: 'Vectors' },
      { id: 'act-matrices', name: 'Matrices' },
      { id: 'act-fractions-multiples', name: 'Fractions and multiples' },
      { id: 'act-real-numbers', name: 'Roots and real numbers' },
    ],
  },
  {
    id: 'act-algebra',
    name: 'Algebra',
    skills: [
      { id: 'act-linear-equations', name: 'Linear equations and inequalities' },
      { id: 'act-systems', name: 'Systems of equations' },
      { id: 'act-quadratics', name: 'Quadratic equations' },
      { id: 'act-polynomials', name: 'Polynomials' },
      { id: 'act-absolute-value', name: 'Absolute value' },
      { id: 'act-rational-expressions', name: 'Rational expressions' },
    ],
  },
  {
    id: 'act-functions',
    name: 'Functions',
    skills: [
      { id: 'act-function-notation', name: 'Function values, composition, and inverses' },
      { id: 'act-graphs', name: 'Graphs, vertices, and transformations' },
      { id: 'act-sequences', name: 'Sequences and series' },
      { id: 'act-exponential-log', name: 'Exponential growth and logarithms' },
    ],
  },
  {
    id: 'act-geometry',
    name: 'Geometry',
    skills: [
      { id: 'act-coordinate-geometry', name: 'Lines and coordinate geometry' },
      { id: 'act-angles-triangles', name: 'Angles and triangles' },
      { id: 'act-area-volume', name: 'Perimeter, area, and volume' },
      { id: 'act-circles', name: 'Circles' },
      { id: 'act-trigonometry', name: 'Trigonometry' },
    ],
  },
  {
    id: 'act-statistics-probability',
    name: 'Statistics & Probability',
    skills: [
      { id: 'act-mean-median', name: 'Mean and median' },
      { id: 'act-data-spread', name: 'Standard deviation' },
      { id: 'act-probability', name: 'Probability' },
      { id: 'act-counting', name: 'Counting' },
      { id: 'act-charts', name: 'Charts, tables, and graphs' },
    ],
  },
  {
    id: 'act-essential-skills',
    name: 'Integrating Essential Skills',
    skills: [
      { id: 'act-ratios-rates', name: 'Ratios, rates, and proportions' },
      { id: 'act-percentages', name: 'Percentages' },
    ],
  },
];

/**
 * The Armenian university entrance exam. It has only skills, the sections of the book, so its
 * one domain has no name and isn't shown. The chapter sets the difficulty: chapter 1 (choose an answer) is easy,
 * chapter 2 (type an answer) is medium, and chapter 3 (sets of statements) is hard.
 */
export const MIASNAKAN_DOMAINS = [
  {
    id: 'miasnakan',
    name: null,
    skills: [
      { id: 'mia-1-arithmetic', name: 'Թվաբանական առաջադրանքներ' },
      { id: 'mia-2-expressions', name: 'Արտահայտությունների ձևափոխություններ և արժեքների հաշվում' },
      { id: 'mia-3-equations', name: 'Հավասարումներ' },
      { id: 'mia-4-inequalities', name: 'Անհավասարումներ' },
      { id: 'mia-5-word-problems', name: 'Տեքստային խնդիրներ' },
      { id: 'mia-6-progressions', name: 'Պրոգրեսիաներ' },
      { id: 'mia-7-functions', name: 'Ֆունկցիաներ' },
      { id: 'mia-8-plane-geometry', name: 'Հարթաչափություն' },
      { id: 'mia-9-solid-geometry', name: 'Տարածաչափություն' },
      { id: 'mia-10-coordinates-vectors', name: 'Կոորդինատների մեթոդ, վեկտորներ' },
      { id: 'mia-equations-inequalities', name: 'Հավասարումներ և անհավասարումներ' },
      { id: 'mia-combinatorics', name: 'Միացություններ' },
    ],
  },
];

/** `level` is the number of filled bars in the difficulty meter. */
export const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', level: 1 },
  { id: 'medium', name: 'Medium', level: 2 },
  { id: 'hard', name: 'Hard', level: 3 },
];

const skillIndex = new Map(
  [...SAT_DOMAINS, ...ACT_DOMAINS, ...MIASNAKAN_DOMAINS].flatMap((domain) =>
    domain.skills.map((skill) => [skill.id, { skill, domain }]),
  ),
);
const difficultyIndex = new Map(DIFFICULTIES.map((item) => [item.id, item]));

export const getSkill = (skillId) => skillIndex.get(skillId)?.skill ?? null;
export const getDomainOfSkill = (skillId) => skillIndex.get(skillId)?.domain ?? null;
export const getDifficulty = (difficultyId) => difficultyIndex.get(difficultyId) ?? null;

/** Letters only, so "&" vs "and", punctuation, and stray PDF spaces don't matter. */
const normalizeName = (name) => name.toLowerCase().replaceAll('&', 'and').replace(/[^a-z]/g, '');

const findByName = (items, name) => {
  const wanted = normalizeName(name);
  return items.find((item) => normalizeName(item.name) === wanted) ?? null;
};

export const findSkillByName = (name) =>
  findByName(SAT_DOMAINS.flatMap((domain) => domain.skills), name);
export const findDifficultyByName = (name) => findByName(DIFFICULTIES, name);

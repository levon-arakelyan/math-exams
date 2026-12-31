/**
 * The sheet with formulas that every student gets in the SAT Math test. `shape` and `dashed` are paths of
 * an SVG with the size of FIGURE_BOX, and `labels` are the letters next to them.
 */
export const FIGURE_BOX = { width: 120, height: 84 };

export const REFERENCE_FIGURES = [
  {
    id: 'circle',
    shape: 'M92 42a32 32 0 1 1-64 0a32 32 0 1 1 64 0M60 42H92',
    labels: [{ x: 76, y: 37, text: 'r' }],
    formulas: ['A=\\pi r^2', 'C=2\\pi r'],
  },
  {
    id: 'rectangle',
    shape: 'M18 18H92V64H18Z',
    labels: [
      { x: 55, y: 12, text: 'ℓ' },
      { x: 102, y: 45, text: 'w' },
    ],
    formulas: ['A=\\ell w'],
  },
  {
    id: 'triangle',
    shape: 'M14 66H106L46 16Z',
    dashed: 'M46 16V66',
    labels: [
      { x: 53, y: 48, text: 'h' },
      { x: 60, y: 79, text: 'b' },
    ],
    formulas: ['A=\\frac{1}{2}bh'],
  },
  {
    id: 'pythagoras',
    shape: 'M24 66H100L24 18ZM24 58H32V66',
    labels: [
      { x: 14, y: 45, text: 'b' },
      { x: 62, y: 79, text: 'a' },
      { x: 68, y: 36, text: 'c' },
    ],
    formulas: ['c^2=a^2+b^2'],
  },
  {
    id: 'triangle30',
    shape: 'M20 66H106L20 16ZM20 58H28V66',
    labels: [
      { x: 11, y: 45, text: 'x' },
      { x: 62, y: 79, text: 'x√3' },
      { x: 70, y: 34, text: '2x' },
      { x: 82, y: 63, text: '30°' },
      { x: 32, y: 34, text: '60°' },
    ],
    formulas: [],
  },
  {
    id: 'triangle45',
    shape: 'M34 66H86L34 14ZM34 58H42V66',
    labels: [
      { x: 25, y: 44, text: 's' },
      { x: 60, y: 79, text: 's' },
      { x: 72, y: 36, text: 's√2' },
      { x: 69, y: 63, text: '45°' },
      { x: 44, y: 36, text: '45°' },
    ],
    formulas: [],
  },
  {
    id: 'box',
    shape: 'M16 32H82V68H16ZM16 32L34 14H100L82 32M100 14V50L82 68',
    labels: [
      { x: 49, y: 80, text: 'ℓ' },
      { x: 98, y: 66, text: 'w' },
      { x: 108, y: 35, text: 'h' },
    ],
    formulas: ['V=\\ell wh'],
  },
  {
    id: 'cylinder',
    shape:
      'M88 18a28 8 0 1 1-56 0a28 8 0 1 1 56 0M32 18V66a28 8 0 0 0 56 0V18M60 18H88',
    dashed: 'M32 66a28 8 0 0 1 56 0',
    labels: [
      { x: 74, y: 7, text: 'r' },
      { x: 97, y: 46, text: 'h' },
    ],
    formulas: ['V=\\pi r^2h'],
  },
  {
    id: 'sphere',
    shape: 'M92 42a32 32 0 1 1-64 0a32 32 0 1 1 64 0M28 42a32 9 0 0 0 64 0M60 42H92',
    dashed: 'M28 42a32 9 0 0 1 64 0',
    labels: [{ x: 74, y: 49, text: 'r' }],
    formulas: ['V=\\frac{4}{3}\\pi r^3'],
  },
  {
    id: 'cone',
    shape: 'M32 64L60 10L88 64M32 64a28 9 0 0 0 56 0M60 64H88',
    dashed: 'M32 64a28 9 0 0 1 56 0M60 10V64',
    labels: [
      { x: 54, y: 46, text: 'h' },
      { x: 71, y: 71, text: 'r' },
    ],
    formulas: ['V=\\frac{1}{3}\\pi r^2h'],
  },
  {
    id: 'pyramid',
    shape: 'M14 68H76L104 50L58 10ZM58 10L76 68',
    dashed: 'M14 68L42 50H104M42 50L58 10M58 10V59',
    labels: [
      { x: 44, y: 80, text: 'ℓ' },
      { x: 96, y: 66, text: 'w' },
      { x: 53, y: 46, text: 'h' },
    ],
    formulas: ['V=\\frac{1}{3}\\ell wh'],
  },
];

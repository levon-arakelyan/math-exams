/**
 * The figures in the background, on a square of 120 × 120. `main` lines are thicker, and `dash` lines are
 * hidden or additional. The curves were calculated from their functions.
 */
export const FIGURE_SHAPES = {
  parabola: (
    <>
      <path d="M4 78H116M42 116V4M110 74l6 4-6 4M38 10l4-6 4 6" />
      <path className="main" d="M34 8Q70 182 106 8" />
      <circle className="dot" cx="70" cy="95" r="2.5" />
    </>
  ),
  circle: (
    <>
      <circle className="main" cx="54" cy="64" r="40" />
      <path d="M54 64L78 32" />
      <path className="main" d="M50 11L112 57.5" />
      <circle className="dot" cx="54" cy="64" r="2.5" />
      <circle className="dot" cx="78" cy="32" r="2.5" />
    </>
  ),
  triangle: (
    <>
      <path className="main" d="M6 100L44 14L114 100Z" />
      <path className="dash" d="M44 14V100" />
      <path d="M44 91h9v9" />
    </>
  ),
  cube: (
    <>
      <path className="main" d="M12 42H78V108H12ZM12 42L42 12H108V78L78 108M78 42L108 12" />
      <path className="dash" d="M42 12V78H108M42 78L12 108" />
    </>
  ),
  sine: (
    <>
      <path d="M2 60H118M112 56l6 4-6 4" />
      <path className="main" d="M4.0 60.0L6.6 52.0L9.2 44.7L11.8 39.0L14.4 35.3L17.0 34.0L19.6 35.3L22.2 39.0L24.8 44.7L27.4 52.0L30.0 60.0L32.6 68.0L35.2 75.3L37.8 81.0L40.4 84.7L43.0 86.0L45.6 84.7L48.2 81.0L50.8 75.3L53.4 68.0L56.0 60.0L58.6 52.0L61.2 44.7L63.8 39.0L66.4 35.3L69.0 34.0L71.6 35.3L74.2 39.0L76.8 44.7L79.4 52.0L82.0 60.0L84.6 68.0L87.2 75.3L89.8 81.0L92.4 84.7L95.0 86.0L97.6 84.7L100.2 81.0L102.8 75.3L105.4 68.0L108.0 60.0" />
    </>
  ),
  cone: (
    <>
      <path className="main" d="M16 92L60 8L104 92" />
      <path className="main" d="M16 92A44 14 0 0 0 104 92" />
      <path className="dash" d="M16 92A44 14 0 0 1 104 92M60 8V92H104" />
    </>
  ),
  cylinder: (
    <>
      <ellipse className="main" cx="60" cy="22" rx="38" ry="12" />
      <path className="main" d="M22 22V98A38 12 0 0 0 98 98V22" />
      <path className="dash" d="M22 98A38 12 0 0 1 98 98M60 22V98" />
    </>
  ),
  pyramid: (
    <>
      <path className="main" d="M8 88L58 8L78 108ZM78 108L114 72L58 8" />
      <path className="dash" d="M8 88L44 66L114 72M44 66L58 8" />
    </>
  ),
  sphere: (
    <>
      <circle className="main" cx="60" cy="60" r="48" />
      <path className="main" d="M12 60A48 15 0 0 0 108 60" />
      <path className="dash" d="M12 60A48 15 0 0 1 108 60M60 60H108" />
      <circle className="dot" cx="60" cy="60" r="2.5" />
    </>
  ),
  hexagon: (
    <>
      <path className="main" d="M60.0 10.0L103.3 35.0L103.3 85.0L60.0 110.0L16.7 85.0L16.7 35.0Z" />
      <path className="dash" d="M60 10V110M16.7 35L103.3 85M16.7 85L103.3 35" />
    </>
  ),
  hyperbola: (
    <>
      <path d="M4 60H116M60 116V4M110 56l6 4-6 4M56 10l4-6 4 6" />
      <path className="main" d="M70.5 6.7L71.6 11.7L72.7 15.8L73.8 19.3L74.8 22.3L75.9 24.9L77.0 27.1L78.1 29.1L79.2 30.8L80.3 32.4L81.4 33.8L82.5 35.1L83.5 36.2L84.6 37.3L85.7 38.2L86.8 39.1L87.9 39.9L89.0 40.7L90.1 41.4L91.2 42.0L92.2 42.6L93.3 43.2L94.4 43.7L95.5 44.2L96.6 44.7L97.7 45.1L98.8 45.6L99.9 46.0L101.0 46.3L102.0 46.7L103.1 47.0L104.2 47.3L105.3 47.6L106.4 47.9L107.5 48.2L108.6 48.5L109.7 48.7L110.7 49.0L111.8 49.2L112.9 49.4L114.0 49.6" />
      <path className="main" d="M6.0 70.4L7.1 70.6L8.2 70.8L9.3 71.0L10.3 71.3L11.4 71.5L12.5 71.8L13.6 72.1L14.7 72.4L15.8 72.7L16.9 73.0L18.0 73.3L19.1 73.7L20.1 74.0L21.2 74.4L22.3 74.9L23.4 75.3L24.5 75.8L25.6 76.3L26.7 76.8L27.8 77.4L28.8 78.0L29.9 78.6L31.0 79.3L32.1 80.1L33.2 80.9L34.3 81.8L35.4 82.7L36.5 83.8L37.5 84.9L38.6 86.2L39.7 87.6L40.8 89.2L41.9 90.9L43.0 92.9L44.1 95.1L45.1 97.7L46.2 100.7L47.3 104.2L48.4 108.3L49.5 113.3" />
    </>
  ),
  vectors: (
    <>
      <path className="main" d="M14 98L92 80M83 77l9 3-7 7M14 98L42 26M35 33l7-7 2 10M14 98L118 9M108 12l10-3-5 9" />
      <path className="dash" d="M42 26L118 9L92 80" />
    </>
  ),
  angle: (
    <>
      <path className="main" d="M110 98H12L88 18" />
      <path d="M52 98A40 40 0 0 0 39.5 69M60 98A48 48 0 0 0 45 63" />
      <path className="dash" d="M12 98L112 54" />
    </>
  ),
  inscribed: (
    <>
      <circle className="main" cx="60" cy="60" r="50" />
      <path className="main" d="M20 90L46 12L108 74Z" />
    </>
  ),
  trapezoid: (
    <>
      <path className="main" d="M6 92H114L86 28H34Z" />
      <path className="dash" d="M34 28V92" />
      <path d="M34 83h9v9M20 60H100" />
    </>
  ),
  log: (
    <>
      <path d="M4 70H116M24 116V4M110 66l6 4-6 4M20 10l4-6 4 6" />
      <path className="main" d="M28.0 114.3L30.1 103.1L32.3 95.3L34.5 89.4L36.6 84.5L38.8 80.4L40.9 76.9L43.0 73.7L45.2 71.0L47.4 68.5L49.5 66.2L51.6 64.1L53.8 62.1L56.0 60.3L58.1 58.6L60.2 57.0L62.4 55.5L64.5 54.1L66.7 52.8L68.8 51.5L71.0 50.3L73.2 49.1L75.3 48.0L77.5 46.9L79.6 45.9L81.8 44.9L83.9 44.0L86.0 43.0L88.2 42.2L90.3 41.3L92.5 40.5L94.7 39.7L96.8 38.9L99.0 38.1L101.1 37.4L103.2 36.7L105.4 36.0L107.5 35.3L109.7 34.6L111.8 34.0L114.0 33.4" />
      <circle className="dot" cx="46" cy="70" r="2.5" />
    </>
  ),
};

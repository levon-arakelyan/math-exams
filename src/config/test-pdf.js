/** What can be added to the original booklet of a test, in the order of the PDF. */
export const TEST_PDF_OPTION = { BLANK: 'blank', ANSWERS: 'answers' };

/** The answers aren't checked, so that nobody sees them by accident. */
export const DEFAULT_TEST_PDF_OPTIONS = {
  [TEST_PDF_OPTION.BLANK]: true,
  [TEST_PDF_OPTION.ANSWERS]: false,
};

export const PDF_TYPE = 'application/pdf';
export const PDF_EXTENSION = '.pdf';

/** The page with the answers. All sizes are in points, as in PDFs: 72 of them are an inch. */
export const ANSWERS_PAGE = {
  /** A4, as the booklets */
  WIDTH: 595,
  HEIGHT: 842,
  /** It is a picture, so it needs several pixels for a point to be sharp on paper. */
  PIXELS_PER_POINT: 4,
  IMAGE_TYPE: 'image/png',
  MARGIN: 44,
  /** The lines above the table: their middle, from the top of the page */
  TITLE: { Y: 54, FONT: '700 17px' },
  NOTES: { Y: 80, LINE: 14, FONT: '400 9px' },
  TABLE: {
    Y: 112,
    COLUMNS: 4,
    ROWS: 20,
    ROW: 32,
    GAP: 12,
    NUMBER_WIDTH: 34,
    /** Around the text of a cell */
    PADDING: 3,
    HEAD_FONT: '700 9px',
    NUMBER_FONT: '400 10px',
    ANSWER_FONT: '600 12px',
  },
  COLOR: { PAPER: '#ffffff', INK: '#111111', LINE: '#8a8f99', HEAD: '#eef0f4' },
  LINE_WIDTH: 0.6,
  RANGE_SEPARATOR: ',  ',
};

import { ANSWERS_PAGE } from '../config/test-pdf.js';

/** Fonts of a canvas aren't loaded by themselves, and a missing one would be replaced silently. */
const loadFonts = (family, text) => {
  const { TITLE, NOTES, TABLE } = ANSWERS_PAGE;
  const fonts = [TITLE.FONT, NOTES.FONT, TABLE.HEAD_FONT, TABLE.NUMBER_FONT, TABLE.ANSWER_FONT];
  return Promise.all(fonts.map((font) => document.fonts.load(`${font} ${family}`, text)));
};

/**
 * Draws the page with the answers and returns it as a picture. `rows` are pairs of texts: the number
 * of a question and its answer. `head` has the titles of these two, and `notes` are below the title.
 */
export async function drawAnswersPage({ title, notes, head, rows }) {
  const { WIDTH, HEIGHT, PIXELS_PER_POINT, MARGIN, TITLE, NOTES, TABLE, COLOR } = ANSWERS_PAGE;
  const family = getComputedStyle(document.body).fontFamily;
  await loadFonts(family, [title, ...notes, ...head, ...rows.flat()].join(''));

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH * PIXELS_PER_POINT;
  canvas.height = HEIGHT * PIXELS_PER_POINT;
  const context = canvas.getContext('2d');
  context.scale(PIXELS_PER_POINT, PIXELS_PER_POINT);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.strokeStyle = COLOR.LINE;
  context.lineWidth = ANSWERS_PAGE.LINE_WIDTH;

  const fill = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  // A text that is too long is made narrower.
  const write = (text, font, x, y, maxWidth) => {
    context.fillStyle = COLOR.INK;
    context.font = `${font} ${family}`;
    context.fillText(text, x, y, maxWidth);
  };
  const drawCell = (text, font, x, y, width) => {
    context.strokeRect(x, y, width, TABLE.ROW);
    write(text, font, x + width / 2, y + TABLE.ROW / 2, width - 2 * TABLE.PADDING);
  };

  const innerWidth = WIDTH - 2 * MARGIN;
  fill(COLOR.PAPER, 0, 0, WIDTH, HEIGHT);
  write(title, TITLE.FONT, WIDTH / 2, TITLE.Y, innerWidth);
  notes.forEach((note, i) => {
    write(note, NOTES.FONT, WIDTH / 2, NOTES.Y + i * NOTES.LINE, innerWidth);
  });

  const columnWidth = (innerWidth - (TABLE.COLUMNS - 1) * TABLE.GAP) / TABLE.COLUMNS;
  const answerWidth = columnWidth - TABLE.NUMBER_WIDTH;
  for (let column = 0; column < TABLE.COLUMNS; column += 1) {
    const x = MARGIN + column * (columnWidth + TABLE.GAP);
    const drawRow = ([number, answer], y, numberFont, answerFont) => {
      drawCell(number, numberFont, x, y, TABLE.NUMBER_WIDTH);
      drawCell(answer, answerFont, x + TABLE.NUMBER_WIDTH, y, answerWidth);
    };
    fill(COLOR.HEAD, x, TABLE.Y, columnWidth, TABLE.ROW);
    drawRow(head, TABLE.Y, TABLE.HEAD_FONT, TABLE.HEAD_FONT);
    rows.slice(column * TABLE.ROWS, (column + 1) * TABLE.ROWS).forEach((row, i) => {
      drawRow(row, TABLE.Y + (i + 1) * TABLE.ROW, TABLE.NUMBER_FONT, TABLE.ANSWER_FONT);
    });
  }

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, ANSWERS_PAGE.IMAGE_TYPE);
  });
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Adds pages to the end of a booklet: those of the PDF `blank`, then the picture `answers`. Both can
 * be null. Without them the booklet stays exactly as it is.
 */
export async function joinTestPdf({ booklet, blank, answers }) {
  if (!blank && !answers) return booklet;
  // It is large, and only needed here.
  const { PDFDocument } = await import('pdf-lib');
  const pdf = await PDFDocument.load(booklet);
  if (blank) {
    const source = await PDFDocument.load(blank);
    const pages = await pdf.copyPages(source, source.getPageIndices());
    pages.forEach((page) => pdf.addPage(page));
  }
  if (answers) {
    const { WIDTH, HEIGHT } = ANSWERS_PAGE;
    const picture = await pdf.embedPng(answers);
    pdf.addPage([WIDTH, HEIGHT]).drawImage(picture, { x: 0, y: 0, width: WIDTH, height: HEIGHT });
  }
  return pdf.save();
}

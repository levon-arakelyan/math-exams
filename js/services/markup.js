/**
 * Question text is stored as short, hand-editable markup:
 *   $...$            formula in LaTeX        __word__   underlined
 *   ![figure-1]      picture                 {{formula-1}}   formula still to be typed
 *   | a | b |        table row (first row is the header; "<" joins the cell to its left)
 * A blank line separates blocks. \$ \_ \| \\ are literal characters.
 */
const TOKEN =
  /\\([\\$_|])|\$((?:\\[\s\S]|[^$\\])+)\$|__((?:\\[\s\S]|[^_\\])+)__|!\[([\w-]+)\]|\{\{([\w-]+)\}\}/g;
const CELL_SEPARATOR = /(?<!\\)\|/;

export const MERGED_CELL = '<';
export const PART = {
  TEXT: 'text',
  FORMULA: 'formula',
  UNDERLINE: 'underline',
  PICTURE: 'picture',
  PENDING: 'pending',
};
export const BLOCK = { PARAGRAPH: 'paragraph', TABLE: 'table' };

export const escapeText = (text) => text.replace(/[\\$_|]/g, '\\$&');
export const formulaMarkup = (tex) => `$${tex}$`;
export const underlineMarkup = (escapedText) => `__${escapedText}__`;
export const pictureMarkup = (name) => `![${name}]`;
export const pendingMarkup = (name) => `{{${name}}}`;
export const tableMarkup = (rows) => rows.map((cells) => `| ${cells.join(' | ')} |`).join('\n');

const unescapeText = (text) => text.replace(/\\([\\$_|])/g, '$1');

export function parseInline(source) {
  const parts = [];
  const addText = (value) => {
    if (!value) return;
    const last = parts.at(-1);
    if (last?.type === PART.TEXT) last.value += value;
    else parts.push({ type: PART.TEXT, value });
  };
  let end = 0;
  for (const match of source.matchAll(TOKEN)) {
    addText(source.slice(end, match.index));
    end = match.index + match[0].length;
    const [, escaped, tex, underlined, picture, pending] = match;
    if (escaped) addText(escaped);
    else if (tex) parts.push({ type: PART.FORMULA, value: tex });
    else if (underlined) parts.push({ type: PART.UNDERLINE, value: unescapeText(underlined) });
    else if (picture) parts.push({ type: PART.PICTURE, value: picture });
    else parts.push({ type: PART.PENDING, value: pending });
  }
  addText(source.slice(end));
  return parts;
}

export function parseMarkup(source) {
  return source
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) =>
      block.startsWith('|')
        ? { type: BLOCK.TABLE, rows: block.split('\n').map(parseRow) }
        : { type: BLOCK.PARAGRAPH, parts: parseInline(block) },
    );
}

/** Returns cells as { parts, span }. */
function parseRow(line) {
  const cells = [];
  for (const raw of line.trim().split(CELL_SEPARATOR).slice(1, -1)) {
    const text = raw.trim();
    if (text === MERGED_CELL && cells.length > 0) cells.at(-1).span += 1;
    else cells.push({ parts: parseInline(text), span: 1 });
  }
  return cells;
}

/** Plain words for searching and for descriptions; formulas keep their LaTeX. */
export function toPlainText(source) {
  const readParts = (parts) =>
    parts
      .filter(({ type }) => type !== PART.PICTURE && type !== PART.PENDING)
      .map(({ value }) => value)
      .join('');
  return parseMarkup(source)
    .map((block) =>
      block.type === BLOCK.TABLE
        ? block.rows.map((row) => row.map(({ parts }) => readParts(parts)).join(' ')).join(' ')
        : readParts(block.parts),
    )
    .join(' ');
}

import katex from '../../vendor/katex/katex.mjs';
import { STRINGS } from '../config/strings.js';
import { BLOCK, PART, parseMarkup } from '../services/markup.js';
import { el } from './dom.js';

export function renderFormula(tex) {
  const node = el('span', { class: 'formula' });
  katex.render(tex, node, { throwOnError: false });
  return node;
}

export function isValidFormula(tex) {
  try {
    katex.renderToString(tex, { throwOnError: true });
    return Boolean(tex.trim());
  } catch {
    return false;
  }
}

/**
 * Renders stored markup. `getPicture(name)` returns { src, width, height, alt? } or undefined.
 * A picture without `src` appears as soon as its `load()` has returned one.
 */
export function renderMarkup(source, getPicture) {
  const renderPart = ({ type, value }) => {
    if (type === PART.TEXT) return value;
    if (type === PART.FORMULA) return renderFormula(value);
    if (type === PART.UNDERLINE) return el('u', {}, value);
    const picture = getPicture(value);
    if (!picture) return null;
    const { src, load, width, height, alt = STRINGS.practice.pictureAlt } = picture;
    const image = el('img', {
      class: type === PART.PENDING ? 'picture is-pending' : 'picture',
      src,
      width,
      height,
      alt,
    });
    if (!src) {
      load().then(
        (url) => {
          image.src = url;
        },
        (error) => console.error(error),
      );
    }
    return image;
  };
  const renderRow = (tag) => (cells) =>
    el(
      'tr',
      {},
      cells.map(({ parts, span }) => el(tag, { colSpan: span }, parts.map(renderPart))),
    );

  return el(
    'div',
    { class: 'content' },
    parseMarkup(source).map((block) => {
      if (block.type === BLOCK.PARAGRAPH) return el('p', {}, block.parts.map(renderPart));
      const [head, ...body] = block.rows;
      return el(
        'div',
        { class: 'table-scroll' },
        el(
          'table',
          {},
          el('thead', {}, renderRow('th')(head)),
          el('tbody', {}, body.map(renderRow('td'))),
        ),
      );
    }),
  );
}

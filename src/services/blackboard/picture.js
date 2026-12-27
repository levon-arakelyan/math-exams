import { PICTURE } from '../../config/picture.js';
import { writeDrawing } from '../drawing-file.js';
import { createCanvas } from './canvas.js';
import { getFrameSize, getFrameView } from './frame.js';

const LONG_NUMBER = /-?\d+\.\d+/g;
const shorten = (text) =>
  text.replace(LONG_NUMBER, (number) => String(Number(Number(number).toFixed(PICTURE.DECIMALS))));

/** Leaves only what can be seen. JSXGraph also has empty layers and hidden helpers. */
function clean(svg) {
  svg.querySelectorAll('foreignObject, filter, [display="none"]').forEach((node) => node.remove());
  svg.querySelectorAll('g:empty').forEach((node) => node.remove());
  svg.querySelectorAll('text').forEach((node) => node.style.removeProperty('font-family'));
  svg.querySelectorAll('[d]').forEach((node) => node.setAttribute('d', shorten(node.getAttribute('d'))));
}

/**
 * Draws the picture of a drawing on a board of its own, so that it doesn't depend on the window.
 * Returns { bytes, width, height } of an SVG file that also has the drawing, to change it later.
 */
export function drawPicture(drawing) {
  const { items, frame, axes, hasLines } = drawing;
  const { width, height } = getFrameSize(frame);
  const container = document.createElement('div');
  container.id = PICTURE.CONTAINER_ID;
  container.className = 'picture-export';
  container.style.width = `${width}px`;
  container.style.height = `${height}px`;
  document.body.append(container);
  const canvas = createCanvas(container, getFrameView(frame));
  try {
    canvas.showGrid(axes, hasLines);
    canvas.show(items);
    const svg = canvas.copySvg();
    clean(svg);
    svg.removeAttribute('style');
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.setAttribute('font-family', PICTURE.FONT);
    return { bytes: new TextEncoder().encode(writeDrawing(svg, drawing)), width, height };
  } finally {
    canvas.destroy();
    container.remove();
  }
}

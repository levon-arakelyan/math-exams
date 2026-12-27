/** A picture made on the admin page also has its drawing, as JSON in <metadata>. */
const TAG = 'metadata';

/** The text of an SVG file. `svg` is its element. */
export function writeDrawing(svg, drawing) {
  const metadata = document.createElementNS(svg.namespaceURI, TAG);
  metadata.textContent = JSON.stringify(drawing);
  svg.prepend(metadata);
  return new XMLSerializer().serializeToString(svg);
}

/** The drawing in the text of an SVG file. */
export const readDrawing = (text) =>
  JSON.parse(new DOMParser().parseFromString(text, 'image/svg+xml').querySelector(TAG).textContent);

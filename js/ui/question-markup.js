import { getPictureUrl, loadPicture } from '../storage/vault.js';
import { renderMarkup } from './markup-view.js';

/**
 * Returns a function that renders any text of this question, including its pictures. `pictureAlt`
 * describes the pictures without a description of their own.
 */
export function createMarkupRenderer(question, pictureAlt) {
  const getPicture = (name) => {
    const picture = question.figures[name];
    return (
      picture && {
        alt: pictureAlt,
        ...picture,
        src: getPictureUrl(picture.src),
        load: () => loadPicture(picture.src),
      }
    );
  };
  return (source) => renderMarkup(source, getPicture);
}

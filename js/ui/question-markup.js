import { getPictureUrl, loadPicture } from '../storage/vault.js';
import { renderMarkup } from './markup-view.js';

/** Returns a function that renders any text of this question, including its pictures. */
export function createMarkupRenderer(question) {
  const getPicture = (name) => {
    const picture = question.figures[name];
    return (
      picture && {
        ...picture,
        src: getPictureUrl(picture.src),
        load: () => loadPicture(picture.src),
      }
    );
  };
  return (source) => renderMarkup(source, getPicture);
}

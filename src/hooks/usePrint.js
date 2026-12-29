import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { pictureLoader } from '../storage/bank.js';

/** Loaded pictures are placed at once, so none can be missing from the PDF. */
const loadPictures = (pages) =>
  Promise.all(
    pages
      .flatMap(({ exercise, questions }) => [exercise, ...questions])
      .filter(Boolean)
      .flatMap(({ figures }) => Object.values(figures ?? {}))
      .map(({ src }) => pictureLoader.load(src)),
  );

/** Anything still loading when the print window opens would be missing from the PDF. */
const waitForContent = (sheet) =>
  Promise.all([
    ...[...document.fonts].map((font) => font.load()),
    ...[...sheet.querySelectorAll('img')].map((image) => image.decode()),
  ]);

/**
 * `sheet` is null, or what PrintSheet needs while pages are being printed. `print` opens the
 * print window with the choices in `options`, and fails when a picture or font can't be loaded.
 * The browser suggests the title of the page as the name of the PDF, or `options.fileName`.
 */
export function usePrint() {
  const sheetRef = useRef(null);
  const [sheet, setSheet] = useState(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const print = async (pages, options) => {
    setIsPreparing(true);
    try {
      await loadPictures(pages);
      flushSync(() => setSheet({ pages, ...options, isReady: false, ref: sheetRef }));
      // It is missing if another page was opened in the meantime.
      if (!sheetRef.current) return;
      await waitForContent(sheetRef.current);
      if (!sheetRef.current) return;
      // The answers need the fonts, because they are measured.
      flushSync(() => setSheet({ pages, ...options, isReady: true, ref: sheetRef }));
      const { title } = document;
      const close = () => {
        if (options.fileName) document.title = title;
        setSheet(null);
      };
      window.addEventListener('afterprint', close, { once: true });
      if (options.fileName) document.title = options.fileName;
      window.print();
    } catch (error) {
      setSheet(null);
      throw error;
    } finally {
      setIsPreparing(false);
    }
  };

  return { sheet, isPreparing, print };
}

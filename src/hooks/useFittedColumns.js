import { useLayoutEffect } from 'react';

const COLUMNS = '--columns';

/** Sets --columns to the first of `choices` in which no text in the grid is cut off or wrapped. */
function fitColumns(grid, choices) {
  grid.classList.add('is-measuring');
  const fits = (columns) => {
    grid.style.setProperty(COLUMNS, columns);
    return [...grid.querySelectorAll('.content > *')].every(
      (block) => block.scrollWidth <= block.clientWidth,
    );
  };
  // The last choice stays when none fits; its text wraps.
  choices.some(fits);
  grid.classList.remove('is-measuring');
}

/**
 * Keeps the number of columns right when the width changes or the formula fonts arrive. Does
 * nothing without `choices`.
 */
export function useFittedColumns(gridRef, choices) {
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || !choices) return undefined;
    let { width } = grid.getBoundingClientRect();
    const fit = () => fitColumns(grid, choices);
    // At once, so the card has its final height when the page scrolls to it.
    fit();
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width === width) return;
      width = contentRect.width;
      fit();
    });
    observer.observe(grid);
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [gridRef, choices]);
}

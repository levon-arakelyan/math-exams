/** Sets --columns to the first of `choices` in which no rendered text in the grid is cut off or wrapped. */
function fitColumns(grid, choices) {
  grid.classList.add('is-measuring');
  const fits = (columns) => {
    grid.style.setProperty('--columns', columns);
    return [...grid.querySelectorAll('.content > *')].every(
      (block) => block.scrollWidth <= block.clientWidth,
    );
  };
  // The last choice stays when none fits; its text wraps.
  choices.some(fits);
  grid.classList.remove('is-measuring');
}

/** Keeps the number of columns right when the width changes or the formula fonts arrive. */
export function keepColumnsFitted(grid, choices) {
  let width = 0;
  grid.style.setProperty('--columns', choices[0]);
  new ResizeObserver(([{ contentRect }]) => {
    if (contentRect.width === width) return;
    width = contentRect.width;
    fitColumns(grid, choices);
  }).observe(grid);
  document.fonts.addEventListener(
    'loadingdone',
    () => grid.isConnected && fitColumns(grid, choices),
    { once: true },
  );
}

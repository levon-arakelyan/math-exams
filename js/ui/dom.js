/**
 * Creates an element. Keys starting with "on" add listeners, `class` and `dataset` work
 * as expected, known properties are set directly, and the rest become attributes.
 */
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (key === 'dataset') Object.assign(node.dataset, value);
    else if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined));
  return node;
}

export function difficultyMeter(difficulty, levels) {
  return el(
    'span',
    { class: 'meter' },
    el(
      'span',
      { class: 'meter-bars', 'aria-hidden': 'true' },
      levels.map(({ level }) =>
        el('span', { class: level <= difficulty.level ? 'bar is-filled' : 'bar' }),
      ),
    ),
    difficulty.name,
  );
}

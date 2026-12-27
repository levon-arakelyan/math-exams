import { EXACT_FIELDS } from '../../config/blackboard.js';

/**
 * The values of an item from what is typed in EXACT_FIELDS, or null if something is missing or
 * wrong. `canvas` reads functions and numbers.
 */
export function readExactValues(tool, texts, canvas) {
  const values = {};
  for (const { name, isFunction, isRequired } of EXACT_FIELDS[tool]) {
    const text = texts[name].trim();
    if (text) {
      values[name] = isFunction ? canvas.readFunction(text) : canvas.readNumber(text);
      if (values[name] === null) return null;
    } else if (isRequired) return null;
  }
  const { from = -Infinity, to = Infinity } = values;
  return from < to ? values : null;
}

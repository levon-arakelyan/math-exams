const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function isEqual(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => isEqual(item, b[i]));
  }
  if (!isObject(a) || !isObject(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && isEqual(a[key], b[key]));
}

export const VERSION = { MINE: 'mine', THEIRS: 'theirs' };

/**
 * Joins two sets of changes to `base`. Objects are joined key by key, and lists are one piece. A
 * piece that both changed differently is a conflict: its path goes to `conflicts`, and the version
 * in `prefer` is taken. A missing key is undefined.
 */
export function merge(base, mine, theirs, prefer = VERSION.MINE) {
  const conflicts = [];
  const join = (from, my, their, path) => {
    if (isEqual(my, from)) return their;
    if (isEqual(their, from) || isEqual(my, their)) return my;
    if (isObject(my) && isObject(their)) {
      const old = isObject(from) ? from : {};
      const result = {};
      for (const key of new Set([...Object.keys(their), ...Object.keys(my)])) {
        const value = join(old[key], my[key], their[key], [...path, key]);
        if (value !== undefined) result[key] = value;
      }
      return result;
    }
    conflicts.push(path);
    return prefer === VERSION.MINE ? my : their;
  };
  return { result: join(base, mine, theirs, []), conflicts };
}

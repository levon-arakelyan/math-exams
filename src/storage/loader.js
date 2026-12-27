/**
 * Loads each key once and shares the result between all components. After a failure, the next call
 * of `load` tries again. `peek` returns what is already loaded, or undefined.
 */
export function createLoader(fetchValue) {
  const loads = new Map();
  const values = new Map();
  return {
    peek: (key) => values.get(key),
    /** Gives a value directly, without loading it. */
    set(key, value) {
      values.set(key, value);
      loads.set(key, Promise.resolve(value));
    },
    load(key) {
      if (!loads.has(key)) {
        const load = fetchValue(key).then((value) => {
          values.set(key, value);
          return value;
        });
        load.catch(() => loads.delete(key));
        loads.set(key, load);
      }
      return loads.get(key);
    },
  };
}

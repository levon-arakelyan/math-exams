import { useRef, useState } from 'react';
import { ITEM, PICK, TOOL_STEPS } from '../config/blackboard.js';
import { build, connect, getNextId, getStep, makeItem } from '../services/blackboard/items.js';

/** The IDs that were chosen for the tool, and the new points among them. */
const NOTHING = { picks: [], made: [] };
const NO_ITEMS = [];

/**
 * Collects what a geometry tool needs, one click after another. `onFinish` gets the items it makes.
 * `extra` are the items to show until then.
 */
export function useConstruction({ tool, value, items, canvasRef, onFinish }) {
  const [chosen, setChosen] = useState(NOTHING);
  const [preview, setPreview] = useState(NO_ITEMS);
  /** Where the pointer was last, to show the preview again when Shift is pressed or released */
  const pointerRef = useRef(null);
  const group = getNextId(items);

  const reset = () => {
    setChosen(NOTHING);
    setPreview(NO_ITEMS);
  };

  /** What would be chosen by a click here, or null. */
  const choose = (event) => {
    const { picks, made } = chosen;
    const step = getStep(tool, picks);
    const canvas = canvasRef.current;
    const all = [...items, ...made];
    const [x, y] = canvas.getPlace(event);
    const add = (type, parents, [left, top]) => {
      const item = makeItem(all, group, type, parents, { x: left, y: top });
      return { picks: [...picks, item.id], made: [...made, item], place: { x, y } };
    };

    const { picks: steps, isOpen } = TOOL_STEPS[tool];
    let found = canvas.find(event, all, step);
    if (isOpen && found?.id === picks[0] && picks.length >= steps.length) {
      return { picks, made, isComplete: true };
    }
    const last = all.find(({ id }) => id === picks.at(-1));
    if (event.shiftKey && step === PICK.POINT && last && PICK.POINT.includes(last.type)) {
      const place = canvas.align(event, last.id, found);
      found = canvas.findPointAt(place, all);
      if (!found) return add(ITEM.POINT, [], place);
    }
    if (!found && step === PICK.POINT) {
      const path = canvas.find(event, all, PICK.PATH);
      if (path) return add(ITEM.GLIDER, [path.id], [x, y]);
      const place = canvas.stickToGrid([x, y], event.pointerType);
      found = canvas.findPointAt(place, all);
      if (!found) return add(ITEM.POINT, [], place);
    }
    if (found) {
      if (picks.includes(found.id)) return null;
      return { picks: [...picks, found.id], made, place: { x, y } };
    }
    return null;
  };

  /** The items for these picks, or undefined if some are missing. */
  const complete = ({ picks, made, place, isComplete }) => {
    if (getStep(tool, picks) && !isComplete) return undefined;
    const all = [...items, ...made];
    return [...made, ...build(tool, { picks, value, place }, all, group)];
  };

  const click = (event) => {
    const next = choose(event);
    if (!next) return;
    const finished = complete(next);
    if (finished) {
      reset();
      onFinish(finished);
    } else {
      setChosen(next);
      setPreview(NO_ITEMS);
    }
  };

  /** Shows what a click here would make. */
  const hover = (event) => {
    const { clientX, clientY, pointerType } = event;
    pointerRef.current = { clientX, clientY, pointerType };
    if (!chosen.picks.length || getStep(tool, chosen.picks) !== PICK.POINT) return;
    const next = choose(event);
    if (!next) return;
    const { picks, made } = next;
    const all = [...items, ...made];
    const points = picks.filter((id) =>
      PICK.POINT.includes(all.find((item) => item.id === id).type),
    );
    const finished = complete(next) ?? [...made, ...connect(points, all, group)];
    setPreview(finished.slice(chosen.made.length));
  };

  const holdShift = (shiftKey) => {
    if (pointerRef.current) hover({ ...pointerRef.current, shiftKey });
  };

  return {
    click,
    holdShift,
    hover,
    reset,
    picks: chosen.picks,
    extra: [...chosen.made, ...preview],
    isWaitingForPoint: chosen.picks.length > 0 && getStep(tool, chosen.picks) === PICK.POINT,
  };
}

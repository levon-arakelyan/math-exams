import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIGURE_CLASS, REDUCED_MOTION } from '../config/figures.js';
import { createBodies, findBody, fitBodies, moveBodies } from '../services/figure-motion.js';
import { useMediaQuery } from './useMediaQuery.js';

const SECOND = 1000;
/** What can be pressed is never a background, even if it is transparent. */
const CONTROLS = 'a, button, input, select, textarea, label, summary, header, [role="separator"]';
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

const getArea = (layer) => ({ width: layer.clientWidth, height: layer.clientHeight });

/** During a test (see background.css) */
const isHidden = (layer) => getComputedStyle(layer).visibility === 'hidden';

/** If nothing of the page covers the background at this element */
function isBackground(target) {
  if (!(target instanceof Element) || target.closest(CONTROLS)) return false;
  for (let element = target; element && element !== document.body; element = element.parentElement) {
    if (element === document.documentElement) break;
    if (getComputedStyle(element).backgroundColor !== TRANSPARENT) return false;
  }
  return true;
}

/** Puts the figures in the layer where their circles are. */
function draw(layer, bodies) {
  [...layer.children].forEach((element, i) => {
    const { size, x, y, angle } = bodies[i];
    element.style.width = `${size}px`;
    element.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${angle}deg)`;
  });
}

/**
 * Moves the children of the layer, and lets the mouse drag them. Returns how many figures there should
 * be.
 */
export function useFigures(layerRef) {
  const [count, setCount] = useState(0);
  const bodiesRef = useRef([]);
  const isDrifting = !useMediaQuery(REDUCED_MOTION);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    let area = getArea(layer);
    const show = (bodies) => {
      bodiesRef.current = bodies;
      setCount(bodies.length);
    };
    show(createBodies(area));
    const observer = new ResizeObserver(() => {
      const next = getArea(layer);
      // It has no size while it is hidden.
      if (!next.width || !next.height) return;
      if (next.width === area.width && next.height === area.height) return;
      show(area.width && area.height ? fitBodies(bodiesRef.current, area, next) : createBodies(next));
      area = next;
      if (layer.children.length === bodiesRef.current.length) draw(layer, bodiesRef.current);
    });
    observer.observe(layer);
    return () => observer.disconnect();
  }, [layerRef]);

  useLayoutEffect(() => draw(layerRef.current, bodiesRef.current), [layerRef, count]);

  useEffect(() => {
    const layer = layerRef.current;
    const { classList } = document.body;
    let held = null;
    let last = performance.now();
    let request;
    const frame = (now) => {
      const bodies = bodiesRef.current;
      if (layer.children.length === bodies.length && !isHidden(layer)) {
        const passed = (now - last) / SECOND;
        moveBodies(bodies, { area: getArea(layer), passed, held, isDrifting });
        draw(layer, bodies);
      }
      last = now;
      request = requestAnimationFrame(frame);
    };
    request = requestAnimationFrame(frame);

    // A finger scrolls the page instead.
    const find = ({ pointerType, target, clientX, clientY }) => {
      const body = pointerType !== 'touch' && findBody(bodiesRef.current, clientX, clientY);
      return body && !isHidden(layer) && isBackground(target) ? body : null;
    };
    const release = () => {
      held = null;
      classList.remove(FIGURE_CLASS.DRAGGING);
    };
    const listeners = {
      pointerdown: (event) => {
        const body = event.button === 0 && find(event);
        if (!body) return;
        const { x, y } = body;
        held = { body, x, y, shiftX: x - event.clientX, shiftY: y - event.clientY };
        classList.add(FIGURE_CLASS.DRAGGING);
      },
      // Otherwise the text of the page would be selected.
      mousedown: (event) => held && event.preventDefault(),
      pointermove: (event) => {
        if (held) {
          held.x = event.clientX + held.shiftX;
          held.y = event.clientY + held.shiftY;
        } else classList.toggle(FIGURE_CLASS.CAN_DRAG, Boolean(find(event)));
      },
      pointerup: release,
      pointercancel: release,
      blur: release,
    };
    Object.entries(listeners).forEach(([type, listener]) => window.addEventListener(type, listener));
    return () => {
      cancelAnimationFrame(request);
      Object.entries(listeners).forEach(([type, listener]) =>
        window.removeEventListener(type, listener),
      );
      classList.remove(...Object.values(FIGURE_CLASS));
    };
  }, [layerRef, isDrifting]);

  return count;
}

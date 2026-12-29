import { useRef } from 'react';
import { NO_FIGURES_SCREEN } from '../../config/figures.js';
import { useFigures } from '../../hooks/useFigures.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { FIGURE_SHAPES } from './figure-shapes.jsx';

const SHAPES = Object.values(FIGURE_SHAPES);

/**
 * Geometric figures behind the page, which drift and can be dragged. During a test they are hidden (see
 * background.css).
 */
export function Background() {
  const hasFigures = !useMediaQuery(NO_FIGURES_SCREEN);
  if (!hasFigures) return null;
  return (
    <div className="background" aria-hidden="true">
      <Figures />
    </div>
  );
}

function Figures() {
  const layerRef = useRef(null);
  const count = useFigures(layerRef);
  return (
    <div ref={layerRef} className="background-figures">
      {Array.from({ length: count }, (_, i) => (
        <svg key={i} viewBox="0 0 120 120">
          {SHAPES[i % SHAPES.length]}
        </svg>
      ))}
    </div>
  );
}

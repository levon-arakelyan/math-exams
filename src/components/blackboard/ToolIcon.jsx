import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { ICONS } from '../../config/icons.js';
import { ICON_DOT, ICON_SIZE, TOOL_PICTURES } from '../../config/tool-icons.js';

/** Font Awesome has no icons for geometry, so most tools have a picture of their own. */
export function ToolIcon({ tool }) {
  if (tool in ICONS.TOOLS) return <FontAwesomeIcon icon={ICONS.TOOLS[tool]} />;
  const { given, lines, dots = [] } = TOOL_PICTURES[tool];
  return (
    <svg className="tool-picture" viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`} aria-hidden="true">
      {given && <path className="is-given" d={given} />}
      {lines && <path d={lines} />}
      {dots.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={ICON_DOT} />
      ))}
    </svg>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo, useRef, useState } from 'react';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { ICONS } from '../config/icons.js';
import { readSideWidth, saveSideWidth } from '../storage/side-width.js';

/** The ID of the panel in the layouts of the library */
const MAIN = 'main';

/**
 * `main` with something next to it, and a line between them that changes their widths. The side can
 * be hidden by dragging the line to the end, and then a button on the line shows it again. It is
 * always visible at first. A double click on the line brings back the default widths.
 *
 * `side` is null when there is only the main part. Otherwise it has an `id`, its `content`, the
 * `sizes` from the config, and the labels `dividerLabel` and `showLabel`.
 */
export function SplitPanels({ main, side }) {
  const [isHidden, setIsHidden] = useState(false);
  const sideRef = useRef(null);
  const { id, content, sizes, dividerLabel, showLabel } = side ?? {};

  // Only the first width: the library would apply a changed one.
  const firstWidth = useMemo(() => sizes && readSideWidth(sizes), [sizes]);

  const showSide = () => {
    sideRef.current.resize(`${readSideWidth(sizes)}%`);
    // What was enough in a wide window can be too narrow in a small one.
    if (sideRef.current.isCollapsed()) sideRef.current.resize(sizes.SIDE_MIN);
  };
  const saveWidth = (layout, { isUserInteraction }) => {
    if (isUserInteraction && layout[id] > 0) saveSideWidth(sizes, layout[id]);
  };
  const resetWidth = () => {
    saveSideWidth(sizes, sizes.SIDE_DEFAULT);
    showSide();
  };

  // `before` is undefined when the side has just appeared.
  const onResize = ({ inPixels }, _, before) => {
    if (inPixels === 0 && !before) showSide();
    else setIsHidden(inPixels === 0);
  };

  return (
    <Group className="split-panels" disableCursor onLayoutChanged={saveWidth}>
      <Panel id={MAIN} className="split-panel" minSize={sizes?.MAIN_MIN}>
        {main}
      </Panel>
      {side && (
        <Separator
          key={`${id}-divider`}
          className="split-divider"
          aria-label={dividerLabel}
          disableDoubleClick
          onDoubleClick={resetWidth}
        >
          {isHidden ? (
            <button
              type="button"
              className="split-handle"
              title={showLabel}
              aria-label={showLabel}
              onClick={showSide}
            >
              <FontAwesomeIcon icon={ICONS.PREVIOUS} />
            </button>
          ) : (
            <span className="split-handle" />
          )}
        </Separator>
      )}
      {side && (
        <Panel
          key={id}
          id={id}
          className="split-panel is-side"
          panelRef={sideRef}
          minSize={sizes.SIDE_MIN}
          defaultSize={`${firstWidth}%`}
          collapsible
          inert={isHidden}
          onResize={onResize}
        >
          {content}
        </Panel>
      )}
    </Group>
  );
}

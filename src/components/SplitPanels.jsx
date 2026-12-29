import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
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
 * `sizes` from the config, and the labels `dividerLabel` and `showLabel`. With `onHide`, there is no
 * button to show it again: `onHide` is called when it was hidden, and has to remove the side.
 */
export function SplitPanels({ main, side }) {
  const [isHidden, setIsHidden] = useState(false);
  const sideRef = useRef(null);
  /** A new side can have no width for a moment, which doesn't mean that it was hidden. */
  const wasShownRef = useRef(false);
  const { id, content, sizes, dividerLabel, showLabel, onHide } = side ?? {};

  // Only the first width: the library would apply a changed one.
  const firstWidth = useMemo(() => sizes && readSideWidth(sizes), [sizes]);

  useLayoutEffect(
    () => () => {
      wasShownRef.current = false;
    },
    [id],
  );

  const showSide = () => {
    sideRef.current.resize(`${readSideWidth(sizes)}%`);
    // What was enough in a wide window can be too narrow in a small one.
    if (sideRef.current.isCollapsed()) sideRef.current.resize(sizes.SIDE_MIN);
  };
  // While the line is dragged, this is called only when it is released.
  const onLayoutChanged = (layout, { isUserInteraction }) => {
    if (isUserInteraction && layout[id] > 0) saveSideWidth(sizes, layout[id]);
    if (layout[id] === 0 && wasShownRef.current) onHide?.();
  };
  const resetWidth = () => {
    saveSideWidth(sizes, sizes.SIDE_DEFAULT);
    showSide();
  };

  // `before` is undefined when the side has just appeared.
  const onResize = ({ inPixels }, _, before) => {
    if (inPixels > 0) wasShownRef.current = true;
    if (inPixels === 0 && !before) showSide();
    else setIsHidden(inPixels === 0);
  };

  return (
    <Group className="split-panels" disableCursor onLayoutChanged={onLayoutChanged}>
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
          {isHidden && !onHide ? (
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

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Group, Panel, Separator } from 'react-resizable-panels';
import { ICONS } from '../../config/icons.js';
import { TEST_SHEETS } from '../../config/tests.js';
import { readBlankWidth, saveBlankWidth } from '../../storage/blank-width.js';

/** The ID of the panel in the layouts of the library */
const BLANK = 'blank';

/**
 * The booklet and the answer blank with a line between them that changes their widths. The blank can
 * be hidden by dragging the line to the end, and then a button on the line shows it again. It is
 * always visible at first. A double click on the line brings back the default widths.
 */
export function ResizableSheets({ booklet, blank }) {
  const { t } = useTranslation();
  const [isHidden, setIsHidden] = useState(false);
  const blankRef = useRef(null);

  const showBlank = () => {
    blankRef.current.resize(`${readBlankWidth()}%`);
    // What was enough in a wide window can be too narrow in a small one.
    if (blankRef.current.isCollapsed()) blankRef.current.resize(TEST_SHEETS.BLANK_MIN);
  };
  const saveWidth = (layout, { isUserInteraction }) => {
    if (isUserInteraction && layout[BLANK] > 0) saveBlankWidth(layout[BLANK]);
  };
  const resetWidth = () => {
    saveBlankWidth(TEST_SHEETS.BLANK_DEFAULT);
    showBlank();
  };

  useLayoutEffect(showBlank, []);

  return (
    <Group className="resizable-sheets" onLayoutChanged={saveWidth}>
      <Panel className="sheet-panel" minSize={TEST_SHEETS.BOOKLET_MIN}>
        {booklet}
      </Panel>
      <Separator
        className="sheet-divider"
        aria-label={t('tests.divider')}
        disableDoubleClick
        onDoubleClick={resetWidth}
      >
        {isHidden ? (
          <button
            type="button"
            className="sheet-handle"
            title={t('tests.showBlank')}
            aria-label={t('tests.showBlank')}
            onClick={showBlank}
          >
            <FontAwesomeIcon icon={ICONS.PREVIOUS} />
          </button>
        ) : (
          <span className="sheet-handle" />
        )}
      </Separator>
      <Panel
        id={BLANK}
        className="sheet-panel is-blank"
        panelRef={blankRef}
        minSize={TEST_SHEETS.BLANK_MIN}
        defaultSize={`${TEST_SHEETS.BLANK_DEFAULT}%`}
        collapsible
        inert={isHidden}
        onResize={({ inPixels }) => setIsHidden(inPixels === 0)}
      >
        {blank}
      </Panel>
    </Group>
  );
}

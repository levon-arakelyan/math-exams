import { useTranslation } from 'react-i18next';
import { BOARD_SIDE } from '../../config/blackboard.js';
import { NARROW_SCREEN } from '../../config/constants.js';
import { BesideContext } from '../../hooks/useIsBeside.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { SplitPanels } from '../SplitPanels.jsx';

/**
 * The questions (`children`) with the blackboard next to them. `blackboard` is a Blackboard, or
 * falsy while it is closed, and then `otherSide` (see SplitPanels) is there instead, if given.
 */
export function BoardSplit({ blackboard, otherSide = null, children }) {
  const { t } = useTranslation();
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  if (isNarrow) {
    return (
      <BesideContext value={false}>
        {children}
        {otherSide?.content}
        {blackboard}
      </BesideContext>
    );
  }
  const boardSide = {
    id: 'blackboard',
    content: blackboard,
    sizes: BOARD_SIDE,
    dividerLabel: t('blackboard.divider'),
    showLabel: t('blackboard.show'),
  };
  return (
    <BesideContext value={true}>
      <SplitPanels main={children} side={blackboard ? boardSide : otherSide} />
    </BesideContext>
  );
}

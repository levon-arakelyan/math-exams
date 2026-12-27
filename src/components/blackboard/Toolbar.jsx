import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { BASIC_TOOLS, PICTURE_TOOLS, TOOL, TOOL_GROUPS } from '../../config/blackboard.js';
import { ICONS } from '../../config/icons.js';
import { CalculatorButton } from '../CalculatorButton.jsx';
import { ToolIcon } from './ToolIcon.jsx';

/**
 * `onUndo`, `onRedo`, `onClear` and `onToggleQuestion` are undefined when there is nothing to undo,
 * redo, clear or show. Without `allowedTools`, all tools are allowed. `children` and the buttons for
 * the question and the calculator are left out if the board is beside the page, which has them.
 * With `isPicture`, there are tools for pictures instead of what helps to solve questions.
 */
export function Toolbar({
  tool,
  allowedTools,
  hasGrid,
  isBeside,
  isPicture,
  isQuestionOpen,
  onChoose,
  onUndo,
  onRedo,
  onClear,
  onToggleQuestion,
  onClose,
  children,
}) {
  const { t } = useTranslation();
  const isShown = (id) => {
    if (isPicture) return id !== TOOL.GRID;
    return allowedTools?.includes(id) ?? !PICTURE_TOOLS.includes(id);
  };
  const groups = Object.entries(TOOL_GROUPS)
    .map(([group, tools]) => [group, tools.filter(isShown)])
    .filter(([, tools]) => tools.length > 0);
  return (
    <div role="toolbar" aria-label={t('blackboard.title')} className="blackboard-bar">
      <div className="blackboard-tools">
        {BASIC_TOOLS.map((id) => (
          <ToolButton key={id} id={id} isUsed={id === tool} onChoose={onChoose} />
        ))}
      </div>
      <div className="blackboard-tools is-editing">
        <ToolButton id={TOOL.ERASER} isUsed={tool === TOOL.ERASER} onChoose={onChoose} />
        <ActionButton icon={ICONS.UNDO} label={t('blackboard.undo')} onClick={onUndo} />
        <ActionButton icon={ICONS.REDO} label={t('blackboard.redo')} onClick={onRedo} />
        <ActionButton icon={ICONS.CLEAR} label={t('blackboard.clear')} onClick={onClear} />
      </div>
      <div className="blackboard-tools is-groups">
        {groups.map(([group, tools]) => (
          <ToolGroup
            key={group}
            group={group}
            tools={tools}
            tool={tool}
            hasGrid={hasGrid}
            onChoose={onChoose}
          />
        ))}
      </div>
      <div className="blackboard-tools is-end">
        {!isBeside && children}
        {!isBeside && !isPicture && (
          <div className="blackboard-helpers">
            <ActionButton
              icon={ICONS.QUESTION}
              label={t('blackboard.question')}
              aria-pressed={isQuestionOpen}
              onClick={onToggleQuestion}
            >
              <span className="long-text">{t('blackboard.question')}</span>
            </ActionButton>
            <CalculatorButton />
          </div>
        )}
        <ActionButton icon={ICONS.REMOVE} label={t('blackboard.close')} onClick={onClose} />
      </div>
    </div>
  );
}

function ToolButton({ id, isUsed, onChoose }) {
  const { t } = useTranslation();
  return (
    <BarButton
      label={t(`blackboard.tools.${id}`)}
      aria-pressed={isUsed}
      onClick={() => onChoose(id)}
    >
      <ToolIcon tool={id} />
    </BarButton>
  );
}

/** A button with the tool of the group that is in use, or its first one. It opens the others. */
function ToolGroup({ group, tools, tool, hasGrid, onChoose }) {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const menuId = `tools-${group}`;
  const anchor = `--${menuId}`;
  const isUsed = tools.includes(tool);

  const choose = (id) => {
    menuRef.current.hidePopover();
    onChoose(id);
  };

  return (
    <>
      <BarButton
        label={t(`blackboard.groups.${group}`)}
        aria-pressed={isUsed}
        popoverTarget={menuId}
        style={{ anchorName: anchor }}
      >
        <ToolIcon tool={isUsed ? tool : tools[0]} />
        <FontAwesomeIcon icon={ICONS.OPEN} className="tool-chevron" />
      </BarButton>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        className="tool-menu"
        style={{ positionAnchor: anchor }}
      >
        {tools.map((id) => (
          <button
            key={id}
            type="button"
            className="tool-choice"
            aria-pressed={id === TOOL.GRID ? hasGrid : id === tool}
            onClick={() => choose(id)}
          >
            <ToolIcon tool={id} />
            {t(`blackboard.tools.${id}`)}
          </button>
        ))}
      </div>
    </>
  );
}

const ActionButton = ({ icon, onClick, children, ...props }) => (
  <BarButton disabled={!onClick} onClick={onClick} {...props}>
    <FontAwesomeIcon icon={icon} />
    {children}
  </BarButton>
);

const BarButton = ({ label, children, ...props }) => (
  <button type="button" className="button is-icon" aria-label={label} title={label} {...props}>
    {children}
  </button>
);

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AXES_SHOWN,
  BOARD_SIZE,
  EXACT_FIELDS,
  ITEM,
  KIND,
  PICK,
  TOOL,
  TOOL_STEPS,
} from '../../config/blackboard.js';
import { useConstruction } from '../../hooks/useConstruction.js';
import { useHistory } from '../../hooks/useHistory.js';
import { createCanvas } from '../../services/blackboard/canvas.js';
import { readExactValues } from '../../services/blackboard/exact.js';
import {
  build,
  erase,
  eraseStrokes,
  getNextId,
  makeItem,
  moveItems,
  replaceItem,
} from '../../services/blackboard/items.js';
import { Modal } from '../Modal.jsx';
import { ExactForm } from './ExactForm.jsx';
import { HintBar } from './HintBar.jsx';
import { QuestionPanel } from './QuestionPanel.jsx';
import { TextEditor } from './TextEditor.jsx';
import { Toolbar } from './Toolbar.jsx';

const NO_ITEMS = [];
const START_VALUES = Object.fromEntries(
  Object.entries(TOOL_STEPS).map(([tool, { input }]) => [tool, String(input?.initial ?? '')]),
);
const ERASABLE = Object.values(ITEM).filter((type) => type !== ITEM.STROKE && type !== ITEM.FILL);
const ERASABLE_LINES = ERASABLE.filter((type) => !KIND.SHADES.includes(type));
const EDITABLE = [ITEM.TEXT, ...PICK.POINT];

const getDistance = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/** The number in a field, kept in its limits, or undefined for tools without one. */
function readValue(tool, text) {
  const { type, min, max, initial, step } = TOOL_STEPS[tool]?.input ?? {};
  if (type !== 'number') return undefined;
  const number = text.trim() === '' ? initial : Number(text);
  const limited = Math.min(max, Math.max(min, Number.isFinite(number) ? number : initial));
  return step === 1 ? Math.round(limited) : limited;
}

/**
 * `onSave` gets everything that is needed to show the same board later, as `saved`. If the board is
 * beside the questions, it doesn't need what the page already shows: the question and `children`.
 * With `picture`, it is for drawing the picture of a lesson: { frame, axes, hasLines, panel }, see
 * NEW_DRAWING. `panel` is shown over the board.
 */
export default function Board({
  page,
  isBeside,
  allowedTools,
  picture,
  saved,
  onSave,
  onClose,
  children,
}) {
  const { t } = useTranslation();
  const { history, commit, undo, redo } = useHistory(saved?.history ?? NO_ITEMS);
  const { past, present: items, future } = history;
  const [hasGrid, setHasGrid] = useState(saved?.hasGrid ?? false);
  const [isQuestionOpen, setIsQuestionOpen] = useState(saved?.isQuestionOpen ?? false);
  const [tool, setTool] = useState(TOOL.PENCIL);
  const [values, setValues] = useState(START_VALUES);
  /** The items while something is erased, before the pointer is released */
  const [erasing, setErasing] = useState(null);
  const [editor, setEditor] = useState(null);
  const [isClearing, setIsClearing] = useState(false);
  /** The last chosen figures don't cross. */
  const [isMissed, setIsMissed] = useState(false);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const strokeRef = useRef(null);
  const eraserRef = useRef(null);
  /** While the pointer is down: where it started, and the points of a free drawing */
  const gestureRef = useRef(null);
  /** The tool is done, but the pointer is still down. */
  const isDoneRef = useRef(false);

  const construction = useConstruction({
    tool,
    value: readValue(tool, values[tool] ?? ''),
    items,
    canvasRef,
    // A ruler alone can't draw an angle of 45°.
    canAlign: !allowedTools,
    onFinish: (made) => {
      if (made.length) commit([...items, ...made]);
      isDoneRef.current = true;
    },
    onMiss: () => setIsMissed(true),
  });

  const save = useEffectEvent(() => {
    const view = canvasRef.current.getView();
    onSave({ history, hasGrid, isQuestionOpen, view });
  });
  const onMove = useEffectEvent((places) => {
    if (tool !== TOOL.MOVE) return;
    const moved = moveItems(items, places);
    canvasRef.current.accept(moved);
    commit(moved);
  });

  useEffect(() => {
    const canvas = createCanvas(containerRef.current, saved?.view);
    canvasRef.current = canvas;
    canvas.onRelease((places) => onMove(places));
    // Also when the page is left with the browser's back button.
    return () => {
      save();
      canvas.destroy();
    };
  }, []);

  // When the window gets narrow, the board is replaced by one that covers the page.
  useEffect(() => save(), [history, hasGrid, isQuestionOpen]);

  const { frame, axes = hasGrid ? AXES_SHOWN.BOTH : AXES_SHOWN.NONE, hasLines } = picture ?? {};
  useEffect(() => canvasRef.current.showGrid(axes, hasLines), [axes, hasLines]);
  useEffect(() => {
    if (frame) canvasRef.current.showFrame(frame);
  }, [frame]);

  useEffect(() => {
    canvasRef.current.show(erasing ?? [...items, ...construction.extra]);
    canvasRef.current.choose(construction.picks);
  });

  const choose = (next) => {
    if (next === TOOL.GRID) {
      setHasGrid(!hasGrid);
      return;
    }
    construction.reset();
    setIsMissed(false);
    setTool(next);
  };

  /** After every figure and text, but not after free drawing and erasing. */
  const finishTool = () => {
    if (!isDoneRef.current) return;
    isDoneRef.current = false;
    setTool(TOOL.MOVE);
  };

  const change = (action) => () => {
    construction.reset();
    action();
  };

  const onShift = useEffectEvent((event) => {
    if (event.key === 'Shift' && !event.repeat && tool in TOOL_STEPS) {
      construction.holdShift(event.type === 'keydown');
    }
  });
  const onShortcut = useEffectEvent((event) => {
    if (event.target.closest('input, .calculator, .modal')) return;
    if (event.key === 'Escape') construction.reset();
    if (!event.ctrlKey && !event.metaKey) return;
    // The place of the key, because Armenian keyboards have other letters on it.
    const isRedo = event.code === 'KeyY' || (event.code === 'KeyZ' && event.shiftKey);
    if (!isRedo && event.code !== 'KeyZ') return;
    event.preventDefault();
    change(isRedo ? redo : undo)();
  });
  useEffect(() => {
    const onKeyDown = (event) => {
      onShift(event);
      onShortcut(event);
    };
    const onKeyUp = (event) => onShift(event);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const drawStroke = (event) => {
    const { pixels } = gestureRef.current;
    const next = canvasRef.current.getPixels(event);
    const last = pixels.at(-1);
    if (last && Math.hypot(next[0] - last[0], next[1] - last[1]) < BOARD_SIZE.STROKE_STEP) return;
    pixels.push(next);
    gestureRef.current.points.push(canvasRef.current.getPlace(event));
    strokeRef.current.setAttribute('points', pixels.join(' '));
  };

  /** Shaded areas are only erased by a click, not on the way to something else. */
  const eraseAt = (event, isClick) => {
    const canvas = canvasRef.current;
    const before = gestureRef.current.items;
    const radius = canvas.toUnits(BOARD_SIZE.ERASER);
    const left = eraseStrokes(before, canvas.getPlace(event), radius);
    const found = canvas.find(
      event,
      left,
      isClick ? ERASABLE : ERASABLE_LINES,
      BOARD_SIZE.ERASER,
    );
    const next = found ? erase(left, found.id) : left;
    if (next === before) return;
    gestureRef.current.items = next;
    setErasing(next);
  };

  const toggleDash = (event) => {
    const line = canvasRef.current.find(event, items, PICK.PATH);
    if (line) commit(replaceItem(items, line.id, { isDashed: !line.isDashed }));
  };

  const onPointerDown = (event) => {
    if (tool === TOOL.MOVE) return;
    // JSXGraph would move the figures.
    event.stopPropagation();
    if (!event.isPrimary || event.button !== 0) return;
    gestureRef.current = { start: event, points: [], pixels: [], items, wasEditing: !!editor };
    if (editor) return;
    setIsMissed(false);
    if (tool !== TOOL.TEXT) event.currentTarget.setPointerCapture(event.pointerId);
    if (tool === TOOL.PENCIL) drawStroke(event);
    else if (tool === TOOL.ERASER) eraseAt(event, true);
    else if (tool === TOOL.DASH) toggleDash(event);
    else if (TOOL_STEPS[tool]?.picks.length) construction.click(event);
  };

  const onPointerMove = (event) => {
    if (tool === TOOL.MOVE) return;
    event.stopPropagation();
    if (!event.isPrimary) return;
    if (tool === TOOL.ERASER) {
      const [x, y] = canvasRef.current.getPixels(event);
      eraserRef.current.setAttribute('cx', x);
      eraserRef.current.setAttribute('cy', y);
    }
    const isDown = gestureRef.current && !gestureRef.current.wasEditing;
    if (isDown && tool === TOOL.PENCIL) drawStroke(event);
    else if (isDown && tool === TOOL.ERASER) eraseAt(event);
    else if (tool in TOOL_STEPS) construction.hover(event);
  };

  const onPointerUp = (event) => {
    if (tool === TOOL.MOVE) return;
    event.stopPropagation();
    const gesture = gestureRef.current;
    if (!event.isPrimary || !gesture || gesture.wasEditing) return;
    gestureRef.current = null;
    if (tool === TOOL.PENCIL) {
      strokeRef.current.setAttribute('points', '');
      if (gesture.points.length > 1) {
        const { points } = gesture;
        commit([...items, makeItem(items, getNextId(items), ITEM.STROKE, [], { points })]);
      }
    } else if (tool === TOOL.ERASER) {
      setErasing(null);
      commit(gesture.items);
    } else if (
      construction.isWaitingForPoint &&
      getDistance(gesture.start, event) > BOARD_SIZE.DRAG
    ) {
      // Lines and circles can also be drawn by dragging from one point to the next.
      construction.click(event);
    }
    finishTool();
  };

  const onPointerCancel = () => {
    gestureRef.current = null;
    strokeRef.current.setAttribute('points', '');
    setErasing(null);
    finishTool();
  };

  // Not when the pointer goes down, because then the browser would take the
  // focus from the field.
  const onClick = (event) => {
    if (tool !== TOOL.TEXT) return;
    const { wasEditing } = gestureRef.current ?? {};
    gestureRef.current = null;
    if (wasEditing) return;
    const canvas = canvasRef.current;
    const item = canvas.find(event.nativeEvent, items, EDITABLE);
    setEditor({ item, at: canvas.getPlace(event), place: canvas.getPixels(event) });
  };

  const saveText = (text) => {
    const { item, at } = editor;
    setEditor(null);
    setTool(TOOL.MOVE);
    if (!item) {
      const [x, y] = at;
      if (text) commit([...items, makeItem(items, getNextId(items), ITEM.TEXT, [], { x, y, text })]);
    } else if (item.type !== ITEM.TEXT) {
      if (text !== item.name) commit(replaceItem(items, item.id, { name: text }));
    } else if (!text) commit(erase(items, item.id));
    else if (text !== item.text) commit(replaceItem(items, item.id, { text }));
  };

  const drawFunction = () => {
    const value = canvasRef.current.readFunction(values[tool]);
    if (value) {
      commit([...items, ...build(tool, { picks: [], value }, items, getNextId(items))]);
      setTool(TOOL.MOVE);
    }
    return Boolean(value);
  };

  /** Makes a point, a graph or a shaded area from typed values. Returns if they could be read. */
  const drawExact = (texts) => {
    const exact = readExactValues(tool, texts, canvasRef.current);
    if (exact) commit([...items, makeItem(items, getNextId(items), tool, [], exact)]);
    return Boolean(exact);
  };

  return (
    <>
      <Toolbar
        tool={tool}
        allowedTools={allowedTools}
        hasGrid={hasGrid}
        isBeside={isBeside}
        isPicture={Boolean(picture)}
        isQuestionOpen={isQuestionOpen && Boolean(page)}
        onChoose={choose}
        onToggleQuestion={page && (() => setIsQuestionOpen(!isQuestionOpen))}
        onUndo={past.length ? change(undo) : undefined}
        onRedo={future.length ? change(redo) : undefined}
        onClear={items.length ? () => setIsClearing(true) : undefined}
        onClose={onClose}
      >
        {children}
      </Toolbar>
      <div className="blackboard-top">
        {picture && tool in EXACT_FIELDS ? (
          <ExactForm key={tool} tool={tool} onDraw={drawExact} />
        ) : (
          <HintBar
            key={tool}
            tool={tool}
            value={values[tool]}
            isMissed={isMissed}
            onChange={(value) => setValues({ ...values, [tool]: value })}
            onDraw={drawFunction}
          />
        )}
        {picture?.panel}
        {isQuestionOpen && page && !isBeside && <QuestionPanel page={page} />}
      </div>
      {isClearing && (
        <Modal
          title={t('blackboard.clear')}
          submitText={t('blackboard.clear')}
          hasCancel
          onSubmit={change(() => commit(NO_ITEMS))}
          onClose={() => setIsClearing(false)}
        >
          <p>{t('blackboard.confirmClear')}</p>
        </Modal>
      )}
      <div
        className="blackboard-canvas"
        data-tool={tool}
        onPointerDownCapture={onPointerDown}
        onPointerMoveCapture={onPointerMove}
        onPointerUpCapture={onPointerUp}
        onPointerCancelCapture={onPointerCancel}
        onClickCapture={onClick}
      >
        <div ref={containerRef} className="blackboard-drawing" />
        <svg className="blackboard-pointer" aria-hidden="true">
          <polyline ref={strokeRef} />
          {/* Outside of the board until the pointer moves */}
          <circle ref={eraserRef} cx={-2 * BOARD_SIZE.ERASER} r={BOARD_SIZE.ERASER} />
        </svg>
        {editor && (
          <TextEditor
            initial={editor.item?.text ?? editor.item?.name ?? ''}
            place={editor.place}
            onSave={saveText}
            onCancel={() => setEditor(null)}
          />
        )}
      </div>
    </>
  );
}

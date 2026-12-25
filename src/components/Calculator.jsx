import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useEffect, useReducer, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { INDICATOR, KEY, KEY_ROWS, KEYBOARD, STEPS } from '../config/calculator.js';
import { ICONS } from '../config/icons.js';
import { useDrag } from '../hooks/useDrag.js';
import { getScreen, INITIAL_STATE, press } from '../services/calculator.js';
import { Formula } from './Formula.jsx';

const PANEL_ID = 'calculator';
const DIGIT = /^\d$/;

/** The calculator and the button that opens it. It stays open until it is closed, and can be moved. */
export function Calculator() {
  const { t } = useTranslation();
  const panelRef = useRef(null);
  const [state, pressKey] = useReducer(press, INITIAL_STATE);
  const { style, handleProps, keepInside } = useDrag(panelRef);
  const { checked, isReplaying } = state;

  useEffect(() => {
    if (!isReplaying) return undefined;
    const timer = setTimeout(() => pressKey(KEY.REPLAY_NEXT), STEPS.REPLAY_DELAY);
    return () => clearTimeout(timer);
  }, [isReplaying, checked]);

  const onToggle = ({ newState }) => {
    if (newState !== 'open') return;
    keepInside();
    panelRef.current.focus();
  };

  const onKeyDown = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'Escape') {
      panelRef.current.hidePopover();
      return;
    }
    const key = DIGIT.test(event.key) ? event.key : KEYBOARD[event.key];
    if (!key) return;
    // Enter would also press the button that has the focus.
    event.preventDefault();
    pressKey(key);
  };

  return (
    <>
      <button
        type="button"
        className="button calculator-button"
        popoverTarget={PANEL_ID}
        aria-label={t('calculator.title')}
        title={t('calculator.title')}
      >
        <FontAwesomeIcon icon={ICONS.CALCULATOR} />
      </button>
      <section
        ref={panelRef}
        id={PANEL_ID}
        popover="manual"
        className="calculator"
        style={style}
        aria-label={t('calculator.title')}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        onToggle={onToggle}
      >
        <div className="calculator-bar" {...handleProps}>
          <FontAwesomeIcon icon={ICONS.DRAG} />
          <button
            type="button"
            className="calculator-close"
            aria-label={t('calculator.close')}
            onClick={() => panelRef.current.hidePopover()}
          >
            <FontAwesomeIcon icon={ICONS.REMOVE} />
          </button>
        </div>
        <Screen state={state} />
        <div className="calculator-keys">
          {KEY_ROWS.flatMap((keys, row) =>
            keys.map(({ key, text, formula, look = '', isTall }, i) => (
              <button
                key={key}
                type="button"
                className={`calculator-key ${look}`}
                style={{ gridArea: `${row + 1} / ${i + 1} / span ${isTall ? 2 : 1}` }}
                aria-label={t(`calculator.keys.${key}`, text)}
                onClick={() => pressKey(key)}
              >
                {ICONS.SIGNS[key] && <FontAwesomeIcon icon={ICONS.SIGNS[key]} />}
                {formula && <Formula tex={formula} />}
                {text}
              </button>
            )),
          )}
        </div>
      </section>
    </>
  );
}

function Screen({ state }) {
  const { text, sign, stepNumber, isChecking, isAnswer } = getScreen(state);
  const indicators = [
    String(stepNumber).padStart(STEPS.NUMBER_LENGTH, '0'),
    !state.memory.eq(0) && INDICATOR.MEMORY,
    !state.grandTotal.eq(0) && INDICATOR.GRAND_TOTAL,
    state.hasError && INDICATOR.ERROR,
    isChecking && INDICATOR.REPLAY,
    isAnswer && INDICATOR.ANSWER,
  ];
  return (
    <div className="calculator-screen">
      <div className="calculator-indicators">
        <span>{indicators.filter(Boolean).join(' ')}</span>
        {sign in ICONS.SIGNS && (
          <span className="calculator-sign">
            <FontAwesomeIcon icon={ICONS.SIGNS[sign]} />
          </span>
        )}
      </div>
      <output>{text}</output>
    </div>
  );
}

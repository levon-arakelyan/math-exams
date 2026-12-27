import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ADMIN } from '../../config/admin.js';
import { AXES_SHOWN } from '../../config/blackboard.js';
import { NEW_DRAWING } from '../../config/picture.js';
import { ADMIN_NAMESPACE } from '../../i18n/admin.js';
import { drawPicture } from '../../services/blackboard/picture.js';
import Board from '../blackboard/Board.jsx';
import { Modal } from '../Modal.jsx';
import { PicturePanel } from './PicturePanel.jsx';

/**
 * The blackboard over the whole page, for drawing a picture. `drawing` is one from before, or
 * undefined. `onSave` gets { bytes, width, height } of the file. Loaded only when it is needed.
 */
export default function PictureEditor({ drawing = NEW_DRAWING, onSave, onClose }) {
  const { t } = useTranslation(ADMIN_NAMESPACE);
  const { items: firstItems, ...firstSettings } = drawing;
  /** { frame, axes, hasLines } */
  const [settings, setSettings] = useState(firstSettings);
  const [board, setBoard] = useState(() => ({
    history: { past: [], present: firstItems, future: [] },
  }));
  const [isLeaving, setIsLeaving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const items = board.history.present;
  const isEmpty = items.length === 0 && settings.axes === AXES_SHOWN.NONE;
  const isChanged =
    items !== firstItems || Object.keys(settings).some((key) => settings[key] !== drawing[key]);

  const save = () => {
    try {
      onSave(drawPicture({ ...settings, items }));
    } catch (error) {
      console.error(error);
      setHasError(true);
    }
  };

  return createPortal(
    <section
      role="dialog"
      className="blackboard"
      aria-label={t('drawing.title')}
      lang={ADMIN.LANGUAGE}
    >
      <Board
        saved={board}
        picture={{
          ...settings,
          panel: (
            <PicturePanel
              settings={settings}
              hasError={hasError}
              onChange={(changes) => setSettings({ ...settings, ...changes })}
            />
          ),
        }}
        onSave={setBoard}
        onClose={isChanged ? () => setIsLeaving(true) : onClose}
      >
        <button type="button" className="button is-primary" disabled={isEmpty} onClick={save}>
          {t('drawing.save')}
        </button>
      </Board>
      {isLeaving && (
        <Modal
          title={t('drawing.leaveTitle')}
          submitText={t('drawing.leave')}
          hasCancel
          onSubmit={onClose}
          onClose={() => setIsLeaving(false)}
        >
          <p>{t('drawing.leaveText')}</p>
        </Modal>
      )}
    </section>,
    document.body,
  );
}

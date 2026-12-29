import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../Modal.jsx';
import { TestScore } from './TestScore.jsx';
import { Verdict } from './Verdict.jsx';

/**
 * The result right after the test, above the test. `score` is from scoreTest and `spent` is the time.
 * Its button calls `onShowDetails`, and closing it in any other way calls `onLeave`.
 */
export function ResultModal({ title, score, spent, onShowDetails, onLeave }) {
  const { t } = useTranslation();
  // The window also closes after its button is pressed.
  const isLeaving = useRef(true);
  return (
    <Modal
      className="result-modal"
      title={
        <>
          {title} <Verdict isPassed={score.isPassed} />
        </>
      }
      submitText={t('tests.showDetails')}
      onSubmit={() => {
        isLeaving.current = false;
      }}
      onClose={() => (isLeaving.current ? onLeave() : onShowDetails())}
    >
      <TestScore score={score} spent={spent} />
    </Modal>
  );
}

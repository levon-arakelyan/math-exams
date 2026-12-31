import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { FIGURE_BOX, REFERENCE_FIGURES } from '../../config/reference-sheet.js';
import { Formula } from '../Formula.jsx';
import { Modal } from '../Modal.jsx';

/** Opens the sheet with formulas that the real test also has */
export function ReferenceButton() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const label = t('examTests.reference.title');
  return (
    <>
      <button
        type="button"
        className="button is-icon"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.REFERENCE} />
        <span className="long-text">{label}</span>
      </button>
      {isOpen && (
        <Modal className="reference-modal" title={label} onClose={() => setIsOpen(false)}>
          <ul className="reference-sheet">
            {REFERENCE_FIGURES.map((figure) => (
              <li key={figure.id}>
                <Figure {...figure} name={t(`examTests.reference.figures.${figure.id}`)} />
                {figure.formulas.map((tex) => (
                  <Formula key={tex} tex={tex} />
                ))}
              </li>
            ))}
          </ul>
          {t('examTests.reference.facts', { returnObjects: true }).map((text) => (
            <p key={text}>{text}</p>
          ))}
        </Modal>
      )}
    </>
  );
}

const Figure = ({ name, shape, dashed, labels }) => (
  <svg viewBox={`0 0 ${FIGURE_BOX.width} ${FIGURE_BOX.height}`} role="img" aria-label={name}>
    <path d={shape} />
    {dashed && <path className="is-dashed" d={dashed} />}
    {labels.map(({ x, y, text }) => (
      <text key={`${x} ${y}`} x={x} y={y}>
        {text}
      </text>
    ))}
  </svg>
);

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { CALCULATOR_ID } from '../config/calculator.js';
import { ICONS } from '../config/icons.js';

/** Opens and closes the calculator, which has to be on the same page. */
export function CalculatorButton() {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      className="button is-icon calculator-button"
      popoverTarget={CALCULATOR_ID}
      aria-label={t('calculator.title')}
      title={t('calculator.title')}
    >
      <FontAwesomeIcon icon={ICONS.CALCULATOR} />
      <span className="long-text">{t('calculator.title')}</span>
    </button>
  );
}

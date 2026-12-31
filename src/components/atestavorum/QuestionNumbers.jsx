import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';

/** Squares with the numbers of the questions. `items` are { index, number, status, isMarked }. */
export function QuestionNumbers({ items, index: current, isFinished, onOpen }) {
  const { t } = useTranslation();
  return (
    <nav className="question-numbers" aria-label={t('atestavorum.numbers')}>
      {items.map(({ index, number, status, isMarked }) => (
        <button
          key={number}
          type="button"
          className={`question-square is-${status}${isMarked ? ' is-marked' : ''}`}
          aria-label={t('atestavorum.openQuestion', {
            number,
            status: t(`atestavorum.statuses.${status}`),
          })}
          aria-current={index === current ? 'true' : undefined}
          onClick={() => onOpen(index)}
        >
          {number}
          {isFinished && <FontAwesomeIcon icon={ICONS.STATUS[status]} />}
        </button>
      ))}
    </nav>
  );
}

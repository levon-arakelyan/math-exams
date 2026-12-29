import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getQuestionNumber } from '../../services/exercises.js';
import { getStatus } from '../../services/progress.js';

/** The place of the exercise in the books, its section, and how its questions went. */
export function ExerciseHead({ page, section }) {
  const { t } = useTranslation();
  const { place } = section;
  const path = [
    { part: 'book', number: place.book },
    { part: 'chapter', number: place.chapter },
    { part: 'section', number: place.section },
  ];
  return (
    <header className="exercise-head">
      <p className="exercise-path">
        {path.map(({ part, number }) => (
          <span key={part}>
            <PathPart part={part} number={number} />
            <FontAwesomeIcon icon={ICONS.PATH} />
          </span>
        ))}
        <b>
          <PathPart part="exercise" number={page.exercise.number} />
        </b>
      </p>
      <h2 title={section.name}>{section.name}</h2>
      <QuestionLine questions={page.questions} />
    </header>
  );
}

/** Where there is little room, only the first letter and the number are shown. */
function PathPart({ part, number }) {
  const { t } = useTranslation();
  return (
    <>
      <span className="path-full">{t(`shtemaran.path.${part}`, { number })}</span>
      <span className="path-short">{t(`shtemaran.shortPath.${part}`, { number })}</span>
    </>
  );
}

/** A line with a part for each question, which scrolls to it. */
function QuestionLine({ questions }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  return (
    <nav className="question-line" aria-label={t('shtemaran.questions')}>
      {questions.map((question, i) => {
        const { id } = question;
        const number = getQuestionNumber(question, i);
        const status = getStatus(progress, id);
        return (
          <button
            key={id}
            type="button"
            className={`is-${status}`}
            title={t('shtemaran.question', { number })}
            aria-label={t('shtemaran.questionStatus', { number, status: t(`status.${status}`) })}
            onClick={() =>
              document.getElementById(id).scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
          />
        );
      })}
    </nav>
  );
}

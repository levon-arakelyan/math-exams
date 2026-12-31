import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useTranslation } from 'react-i18next';
import { IS_EXERCISE_PATH_ON } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getQuestionNumber } from '../../services/exercises.js';
import { getStatus } from '../../services/progress.js';

/** The place of the exercise in the books, its section, and how its questions went. */
export function ExerciseHead({ page, section }) {
  return (
    <header className="exercise-head">
      {IS_EXERCISE_PATH_ON && <ExercisePath place={section.place} number={page.exercise.number} />}
      <h2 title={section.name}>{section.name}</h2>
      <QuestionLine questions={page.questions} />
    </header>
  );
}

function ExercisePath({ place, number: exerciseNumber }) {
  const { t } = useTranslation();
  const getNames = (part, number) => ({
    name: t(`shtemaran.path.${part}`, { number }),
    shortName: t(`shtemaran.shortPath.${part}`, { number }),
  });
  return (
    <p className="exercise-path">
      <span>
        <PathPart name={t(`books.${place.book}`)} shortName={t(`shortBooks.${place.book}`)} />
        <FontAwesomeIcon icon={ICONS.PATH} />
      </span>
      {['chapter', 'section'].map((part) => (
        <span key={part}>
          <PathPart {...getNames(part, place[part])} />
          <FontAwesomeIcon icon={ICONS.PATH} />
        </span>
      ))}
      <b>
        <PathPart {...getNames('exercise', exerciseNumber)} />
      </b>
    </p>
  );
}

/** Where there is little room, only the first letters and the number are shown. */
function PathPart({ name, shortName }) {
  return (
    <>
      <span className="path-full">{name}</span>
      <span className="path-short">{shortName}</span>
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

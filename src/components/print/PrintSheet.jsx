import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { AnswerPages } from './AnswerPages.jsx';
import { ExerciseBox } from './ExerciseBox.jsx';
import { QuestionBox } from './QuestionBox.jsx';

/** The printed questions and, on the last pages, their answers. Only the print window shows it. */
export function PrintSheet({ ref, title, pages, hasAnswers }) {
  const { i18n } = useTranslation();
  return createPortal(
    <div ref={ref} className="sheet" lang={i18n.language}>
      <h1>{title}</h1>
      {pages.map(({ id, exercise, questions }, i) =>
        exercise ? (
          <ExerciseBox key={id} number={i + 1} exercise={exercise} questions={questions} />
        ) : (
          <QuestionBox key={id} number={i + 1} question={questions[0]} />
        ),
      )}
      {hasAnswers && <AnswerPages pages={pages} />}
    </div>,
    document.body,
  );
}

import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { PRINT_PLACEMENT } from '../../config/constants.js';
import { AnswerPages } from './AnswerPages.jsx';
import { ExerciseBox } from './ExerciseBox.jsx';
import { QuestionBox } from './QuestionBox.jsx';
import { QuestionExtras } from './QuestionExtras.jsx';
import { SolutionPages } from './SolutionPages.jsx';

/**
 * The printed questions. `answers` and `solutions` are placements, or null to leave them out.
 * `borders` is one of PRINT_BORDER, or null, and `pageBreaks` is one of PRINT_PAGE_BREAK.
 * `description` tells which filters were used, or is empty.
 * `isReady` is false until the answers can be measured. Only the print window shows it.
 */
export function PrintSheet({
  ref,
  title,
  description,
  pages,
  answers,
  solutions,
  borders,
  pageBreaks,
  isReady,
}) {
  const { i18n } = useTranslation();
  const classes = ['sheet', `breaks-${pageBreaks}`, borders && `has-${borders}`];
  const renderExtras = (page) => (
    <QuestionExtras
      page={page}
      hasAnswers={answers === PRINT_PLACEMENT.AFTER_QUESTION}
      hasSolutions={solutions === PRINT_PLACEMENT.AFTER_QUESTION}
    />
  );
  return createPortal(
    <div
      ref={ref}
      className={classes.filter(Boolean).join(' ')}
      lang={i18n.language}
      style={{ '--digits': String(pages.length).length }}
    >
      <h1>{title}</h1>
      {description && <p className="sheet-description">{description}</p>}
      {pages.map((page, i) =>
        page.exercise ? (
          <ExerciseBox
            key={page.id}
            number={i + 1}
            exercise={page.exercise}
            questions={page.questions}
          >
            {renderExtras(page)}
          </ExerciseBox>
        ) : (
          <QuestionBox key={page.id} number={i + 1} question={page.questions[0]}>
            {renderExtras(page)}
          </QuestionBox>
        ),
      )}
      {isReady && answers === PRINT_PLACEMENT.AT_END && <AnswerPages pages={pages} />}
      {solutions === PRINT_PLACEMENT.AT_END && <SolutionPages pages={pages} />}
    </div>,
    document.body,
  );
}

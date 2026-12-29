import { useTranslation } from 'react-i18next';
import { LESSON_PART } from '../../config/constants.js';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { InlineMarkup, Markup } from '../Markup.jsx';
import { LessonSection } from './LessonSection.jsx';

/** A lesson has either `types`, the kinds of questions with their steps and examples, or `examples`. */
export function LessonBody({ lesson: { idea, rules, types, examples, mistakes, figures } }) {
  return (
    <div className="lesson-body">
      <LessonSection part={LESSON_PART.IDEA}>
        <Markup source={idea} figures={figures} />
      </LessonSection>
      <LessonSection part={LESSON_PART.RULES}>
        {rules.map((rule, i) => (
          <Rule key={i} {...rule} figures={figures} />
        ))}
      </LessonSection>
      {types ? (
        <LessonSection part={LESSON_PART.TYPES}>
          {types.map((type, i) => (
            <QuestionType key={i} {...type} figures={figures} />
          ))}
        </LessonSection>
      ) : (
        <LessonSection part={LESSON_PART.EXAMPLES}>
          <Examples examples={examples} figures={figures} />
        </LessonSection>
      )}
      <LessonSection part={LESSON_PART.MISTAKES}>
        <ul className="mistakes">
          {mistakes.map((mistake, i) => (
            <li key={i}>
              <Markup source={mistake.text} figures={figures} />
            </li>
          ))}
        </ul>
      </LessonSection>
    </div>
  );
}

function Rule({ title, text, figures }) {
  return (
    <div className="lesson-rule">
      <h4><InlineMarkup source={title} /></h4>
      <Markup source={text} figures={figures} />
    </div>
  );
}

/** `text` is what a student must know only for this kind of questions. */
function QuestionType({ title, text, steps, examples, figures }) {
  const { t } = useTranslation();
  return (
    <div className="question-type">
      <h4><InlineMarkup source={title} /></h4>
      {text && <Markup source={text} figures={figures} />}
      <p className="steps-title">{t('lesson.steps')}</p>
      <ol className="steps">
        {steps.map((step, i) => (
          <li key={i}>
            <Markup source={step} figures={figures} />
          </li>
        ))}
      </ol>
      <Examples examples={examples} figures={figures} />
    </div>
  );
}

const Examples = ({ examples, figures }) =>
  examples.map((example, i) => (
    <Example key={i} number={i + 1} {...example} figures={figures} />
  ));

/** The solution is closed at first, so students can try the example themselves. */
function Example({ number, difficulty, question, solution, figures }) {
  const { t } = useTranslation();
  return (
    <div className="example">
      <div className="example-head">
        <h4>{t('lesson.example', { number })}</h4>
        <DifficultyMeter difficultyId={difficulty} />
      </div>
      <Markup source={question} figures={figures} />
      <details className="solution">
        <summary>{t('lesson.solution')}</summary>
        <Markup source={solution} figures={figures} />
      </details>
    </div>
  );
}

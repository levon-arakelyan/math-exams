import { useTranslation } from 'react-i18next';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { InlineMarkup, Markup } from '../Markup.jsx';
import { LessonSection } from './LessonSection.jsx';

/** A lesson has either `types`, the kinds of questions with their steps and examples, or `examples`. */
export function LessonBody({ lesson: { idea, rules, types, examples, mistakes, figures } }) {
  const { t } = useTranslation();
  return (
    <div className="lesson-body">
      <LessonSection title={t('lesson.idea')}>
        <Markup source={idea} figures={figures} />
      </LessonSection>
      <LessonSection title={t('lesson.rules')}>
        {rules.map((rule) => (
          <Rule key={rule.title} {...rule} figures={figures} />
        ))}
      </LessonSection>
      {types ? (
        <LessonSection title={t('lesson.types')}>
          {types.map((type) => (
            <QuestionType key={type.title} {...type} figures={figures} />
          ))}
        </LessonSection>
      ) : (
        <LessonSection title={t('lesson.examples')}>
          <Examples examples={examples} figures={figures} />
        </LessonSection>
      )}
      <LessonSection title={t('lesson.mistakes')}>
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
        {steps.map((step) => (
          <li key={step}>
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

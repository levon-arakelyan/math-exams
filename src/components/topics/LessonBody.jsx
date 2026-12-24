import { useTranslation } from 'react-i18next';
import { findExam } from '../../config/exams.js';
import { DifficultyMeter } from '../DifficultyMeter.jsx';
import { Markup } from '../Markup.jsx';
import { ExamBadges } from './ExamBadges.jsx';
import { LessonSection } from './LessonSection.jsx';

export function LessonBody({ lesson: { idea, rules, examples, mistakes, figures } }) {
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
      <LessonSection title={t('lesson.examples')}>
        {examples.map((example, i) => (
          <Example key={i} number={i + 1} {...example} figures={figures} />
        ))}
      </LessonSection>
      <LessonSection title={t('lesson.mistakes')}>
        <ul className="mistakes">
          {mistakes.map((mistake, i) => (
            <li key={i}>
              <Markup source={mistake} figures={figures} />
            </li>
          ))}
        </ul>
      </LessonSection>
    </div>
  );
}

/** `exams` holds the IDs of the exams that need this rule. Without it, the rule is for all of them. */
function Rule({ title, text, exams, figures }) {
  return (
    <div className="lesson-rule">
      <div className="lesson-rule-head">
        <h4>{title}</h4>
        {exams && <ExamBadges exams={exams.map(findExam)} />}
      </div>
      <Markup source={text} figures={figures} />
    </div>
  );
}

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

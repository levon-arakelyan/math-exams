import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { MISTAKES_STEP } from '../../config/students.js';
import { LanguageScope } from '../../i18n/LanguageScope.jsx';
import { isTyped } from '../../services/filters.js';
import { CorrectAnswer } from '../CorrectAnswer.jsx';
import { Markup } from '../Markup.jsx';

/** The topics, the weakest first. Each opens the questions that were wrong. `topics` are from getTopicResults. */
export function StudentTopics({ exam, topics }) {
  const { t } = useTranslation();
  const answered = topics.reduce((sum, topic) => sum + topic.answered, 0);
  const correct = topics.reduce((sum, topic) => sum + topic.correct, 0);
  return (
    <section className="student-card">
      <h3>{t('students.topics')}</h3>
      <p className="hint student-note">
        {t('students.topicsNote', { answered, percent: Math.round((correct / answered) * 100) })}
      </p>
      <ul className="student-topics">
        {topics.map((topic) => (
          <Topic key={topic.id} exam={exam} topic={topic} />
        ))}
      </ul>
    </section>
  );
}

function Topic({ exam, topic: { name, domain, answered, correct, mistakes } }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [limit, setLimit] = useState(MISTAKES_STEP);
  const part = correct / answered;
  return (
    <li>
      <button
        type="button"
        className="student-topic"
        aria-expanded={isOpen}
        disabled={mistakes.length === 0}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="student-topic-name" lang={exam.language}>
          <strong>{name}</strong>
          {domain && <span>{domain}</span>}
        </span>
        <span className="student-topic-result">
          <span>{t('students.correctOf', { correct, answered })}</span>
          <b>{t('students.percent', { percent: Math.round(part * 100) })}</b>
          <span className="part-line" style={{ '--part': part }} />
        </span>
        <FontAwesomeIcon icon={isOpen ? ICONS.UP : ICONS.OPEN} />
      </button>
      {isOpen && (
        <div className="student-mistakes">
          {mistakes.slice(0, limit).map((mistake) => (
            <Mistake key={mistake.question.id} exam={exam} {...mistake} />
          ))}
          {mistakes.length > limit && (
            <button type="button" className="button" onClick={() => setLimit(limit + MISTAKES_STEP)}>
              {t('students.more', { count: mistakes.length - limit })}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function Mistake({ exam, question, answer, isFixed }) {
  const { t } = useTranslation();
  const { exercise, figures } = question;
  return (
    <article className="student-mistake">
      <div lang={exam.language}>
        {exercise?.condition && <Markup source={exercise.condition} figures={exercise.figures} />}
        <Markup source={question.question} figures={figures} />
      </div>
      <dl>
        <dt>{t('students.answer')}</dt>
        <dd className="is-incorrect">
          <Answer question={question} answer={answer} />
        </dd>
        <dt>{t('students.correctAnswer')}</dt>
        <dd className="is-correct">
          {isTyped(question) ? (
            // With the decimal sign of the exam
            <LanguageScope language={exam.language}>
              <CorrectAnswer question={question} separator={` ${t('tests.or')} `} />
            </LanguageScope>
          ) : (
            <Answer question={question} answer={question.correctAnswer} />
          )}
        </dd>
      </dl>
      {isFixed && <p className="hint">{t('students.fixed')}</p>}
    </article>
  );
}

/** A chosen option with its text, or a typed answer */
function Answer({ question, answer }) {
  const option = question.options.find(({ letter }) => letter === answer);
  if (!option) return answer;
  return (
    <>
      <b>{option.letter})</b> <Markup source={option.content} figures={question.figures} />
    </>
  );
}

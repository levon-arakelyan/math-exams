import { getDomainOfSkill, getSkill } from '../../config/taxonomy.js';
import { Markup } from '../Markup.jsx';
import { AnswerArea } from './AnswerArea.jsx';
import { CardMeta } from './CardMeta.jsx';

export function QuestionCard({ question }) {
  return (
    <article className="card">
      <header className="card-head">
        <div>
          <p className="card-domain">{getDomainOfSkill(question.skill)?.name}</p>
          <h2>{getSkill(question.skill)?.name}</h2>
        </div>
        <CardMeta id={question.id} difficultyId={question.difficulty} />
      </header>
      <Markup source={question.question} figures={question.figures} />
      <AnswerArea question={question} />
    </article>
  );
}

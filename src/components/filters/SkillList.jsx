import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { STATUS } from '../../config/constants.js';
import { useKeepVisible } from '../../hooks/useKeepVisible.js';
import { useProgress } from '../../hooks/useProgress.jsx';
import { getStatus } from '../../services/progress.js';

const NO_SKILLS = [];

/** By skill: how many questions there are, and how many of them are answered. */
function countBySkill(questions, progress) {
  const counts = {};
  questions.forEach(({ id, skill }) => {
    counts[skill] ??= { solved: 0, total: 0 };
    counts[skill].total += 1;
    if (getStatus(progress, id) !== STATUS.UNANSWERED) counts[skill].solved += 1;
  });
  return counts;
}

const isSame = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/**
 * The domains of an exam with their skills, like the chapters in BookContents. `chosen` are the
 * skills of the chosen domain, or one skill. What is chosen can be pressed again to show all.
 */
export function SkillList({ domains, questions, chosen, onChoose }) {
  const { t } = useTranslation();
  const { progress } = useProgress();
  const counts = useMemo(() => countBySkill(questions, progress), [questions, progress]);
  const listRef = useRef(null);
  const chosenRef = useRef(null);
  useKeepVisible(listRef, chosenRef, chosen.join());

  const toggle = (ids) => onChoose(isSame(ids, chosen) ? NO_SKILLS : ids);
  return (
    <nav ref={listRef} className="book-list" aria-label={t('filters.topics')}>
      {domains.map(({ id: domainId, name, skills }) => {
        const ids = skills.map(({ id }) => id);
        return (
          <section key={domainId}>
            <button
              type="button"
              className="book-chapter"
              title={name}
              aria-pressed={isSame(ids, chosen)}
              onClick={() => toggle(ids)}
            >
              <span>{name}</span>
            </button>
            {skills.map((skill, i) => {
              const isChosen = isSame([skill.id], chosen);
              return (
                <button
                  key={skill.id}
                  ref={isChosen ? chosenRef : undefined}
                  type="button"
                  className="book-section"
                  title={skill.name}
                  aria-pressed={isChosen}
                  onClick={() => toggle([skill.id])}
                >
                  <b>{i + 1}</b>
                  <span>{skill.name}</span>
                  {counts[skill.id] && <small>{t('shtemaran.solved', counts[skill.id])}</small>}
                </button>
              );
            })}
          </section>
        );
      })}
    </nav>
  );
}

import { useTranslation } from 'react-i18next';
import { Solutions } from './Solutions.jsx';

/** The solutions, on pages of their own, numbered like the questions. */
export function SolutionPages({ pages }) {
  const { t } = useTranslation();
  return (
    <section className="sheet-solutions">
      <h2>{t('print.solutionsTitle')}</h2>
      {pages.map(({ id, exercise, questions }, i) => (
        <div key={id} className="sheet-solution-row">
          <span className="sheet-number">{i + 1}</span>
          <div className="sheet-body">
            <Solutions questions={questions} isExercise={Boolean(exercise)} />
          </div>
        </div>
      ))}
    </section>
  );
}

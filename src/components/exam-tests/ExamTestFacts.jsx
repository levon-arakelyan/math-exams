import { useTranslation } from 'react-i18next';

/** The time and the number of questions, next to the instructions */
export function ExamTestFacts({ count, minutes }) {
  const { t } = useTranslation();
  return (
    <dl>
      <div>
        <dt>{t('tests.facts.time')}</dt>
        <dd>{t('tests.facts.minutes', { minutes })}</dd>
      </div>
      <div>
        <dt>{t('examTests.questions')}</dt>
        <dd>{count}</dd>
      </div>
    </dl>
  );
}

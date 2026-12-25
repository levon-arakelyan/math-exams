import { useTranslation } from 'react-i18next';
import { Markup } from './Markup.jsx';

export function Explanation({ question }) {
  const { t } = useTranslation();
  if (!question.explanation) return <p>{t('practice.noExplanation')}</p>;
  return <Markup source={question.explanation} figures={question.figures} />;
}

import { useTranslation } from 'react-i18next';

/**
 * The points of the parts of a test, each with a line that shows them. A part of `sections` is
 * { id, type, points, max }, or it has a `name` instead of the type. Those of a blank also have a `level`, and the numbers `from` and `to`.
 */
export function ScoreParts({ sections }) {
  const { t } = useTranslation();
  return (
    <ul>
      {sections.map((section) => (
        <li key={section.id}>
          <span>
            {section.level && <b>{t(`tests.levels.${section.level}`)} </b>}
            {section.name ?? t(`tests.types.${section.type}`)}{' '}
            {section.from && <small>{[...new Set([section.from, section.to])].join('–')}</small>}
          </span>
          <b>{t('tests.points', section)}</b>
          <span className="part-line" style={{ '--part': section.points / section.max }} />
        </li>
      ))}
    </ul>
  );
}

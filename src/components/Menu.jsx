import { useTranslation } from 'react-i18next';
import { generatePath, NavLink } from 'react-router';
import { EXAMS } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';

export function Menu() {
  const { t } = useTranslation();
  const links = [
    ...EXAMS.map(({ id, name }) => ({ to: generatePath(ROUTES.EXAM, { examId: id }), name })),
    { to: ROUTES.TOPICS, name: t('app.topics') },
  ];
  return (
    <nav className="menu" aria-label={t('app.menu')}>
      {links.map(({ to, name }) => (
        <NavLink key={to} to={to} className="menu-link">
          {name}
        </NavLink>
      ))}
    </nav>
  );
}

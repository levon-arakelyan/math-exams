import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, NavLink } from 'react-router';
import { EXAMS } from '../config/exams.js';
import { ICONS } from '../config/icons.js';
import { ROUTES } from '../config/routes.js';

const MENU_ID = 'menu';

/**
 * The links to all pages. On phones they are in a popover, which the browser closes when something
 * else is pressed.
 */
export function Menu() {
  const { t } = useTranslation();
  const menuRef = useRef(null);
  const links = [
    ...EXAMS.map(({ id, name }) => ({ to: generatePath(ROUTES.EXAM, { examId: id }), name })),
    { to: ROUTES.TESTS, name: t('app.tests') },
    { to: ROUTES.ATESTAVORUM, name: t('app.atestavorum') },
    { to: ROUTES.TOPICS, name: t('app.topics') },
  ];
  return (
    <>
      <button
        type="button"
        className="menu-button"
        popoverTarget={MENU_ID}
        aria-label={t('app.menu')}
      >
        <FontAwesomeIcon icon={ICONS.MENU} />
      </button>
      <nav ref={menuRef} id={MENU_ID} popover="auto" className="menu" aria-label={t('app.menu')}>
        {links.map(({ to, name }) => (
          <NavLink
            key={to}
            to={to}
            className="menu-link"
            onClick={() => menuRef.current.hidePopover()}
          >
            {name}
          </NavLink>
        ))}
      </nav>
    </>
  );
}

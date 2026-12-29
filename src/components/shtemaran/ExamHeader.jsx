import { useTranslation } from 'react-i18next';
import { PHONE_SCREEN } from '../../config/constants.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { SectionLinks } from '../SectionLinks.jsx';
import { BackLink } from '../tests/BackLink.jsx';
import { ExamMenu } from './ExamMenu.jsx';

/**
 * The header of the pages with the new design: one for the site and the exam. `children` stand after
 * the links. On phones, `back` (what BackLink needs) is in the place of the logo.
 */
export function ExamHeader({ back, children }) {
  const { t } = useTranslation();
  const isPhone = useMediaQuery(PHONE_SCREEN);
  return (
    <header className="shtemaran-header">
      {back && isPhone ? (
        <BackLink {...back} />
      ) : (
        <div className="shtemaran-brand">
          <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width="34" height="34" />
          <h1>{t('app.name')}</h1>
        </div>
      )}
      <ExamMenu />
      <SectionLinks />
      {children}
    </header>
  );
}

import { PHONE_SCREEN } from '../../config/constants.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { SectionLinks } from '../SectionLinks.jsx';
import { SiteBrand } from '../SiteBrand.jsx';
import { BackLink } from '../tests/BackLink.jsx';
import { ExamMenu } from './ExamMenu.jsx';

/**
 * The header of all pages: one for the site and the exam. `children` stand after
 * the links. On phones, `back` (what BackLink needs) is in the place of the logo.
 */
export function ExamHeader({ back, children }) {
  const isPhone = useMediaQuery(PHONE_SCREEN);
  return (
    <header className="shtemaran-header">
      {back && isPhone ? (
        <BackLink {...back} />
      ) : (
        <SiteBrand />
      )}
      <ExamMenu />
      <SectionLinks />
      {children}
    </header>
  );
}

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { PHONE_SCREEN } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { SECTION } from '../../config/all-exams.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { BackLink } from './BackLink.jsx';

/**
 * The title of a page with tests, in a container of its own or at the top of another one. Before it is
 * the way back to the list (on phones it is in ExamHeader), or without `backTo` the picture of the
 * section, or `icon`. `note` stands next to the title, and `children` at the end.
 */
export function TestHead({
  title,
  icon = ICONS.SECTIONS[SECTION.TESTS],
  note,
  backTo,
  children,
}) {
  const isPhone = useMediaQuery(PHONE_SCREEN);
  return (
    <header className="test-head">
      {backTo ? (
        !isPhone && <BackLink to={backTo} />
      ) : (
        <span className="test-head-icon">
          <FontAwesomeIcon icon={icon} />
        </span>
      )}
      <div className="test-head-text">
        <h2>{title}</h2>
      </div>
      {note}
      {children}
    </header>
  );
}

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BlackboardButton } from '../blackboard/BlackboardButton.jsx';
import { Calculator } from '../Calculator.jsx';
import { BackLink } from './BackLink.jsx';
import { Timer } from './Timer.jsx';

/**
 * The top of a running test, instead of the header of the site: the way back, the time and the tools.
 * `timer` is for Timer, and `board` is from useBlackboard. `children` are more tools, and `submitText` is
 * for the button at the end.
 */
export function RunBar({ title, listAddress, timer, board, submitText, onSubmit, children }) {
  const { t } = useTranslation();
  // The page before it could be scrolled down.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <header className="run-bar">
      <div>
        <BackLink to={listAddress} />
        <h2>{title}</h2>
      </div>
      <Timer {...timer} hasIcon hasLine />
      <div>
        <div className="shtemaran-tools">
          <BlackboardButton board={board} />
          <Calculator />
          {children}
        </div>
        <button type="button" className="button is-primary" onClick={onSubmit}>
          {submitText ?? t('tests.submit')}
        </button>
      </div>
    </header>
  );
}

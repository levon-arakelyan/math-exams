import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { ExamHeader } from '../shtemaran/ExamHeader.jsx';
import { PanelButton } from '../shtemaran/PanelButton.jsx';
import { LanguageSwitch } from './LanguageSwitch.jsx';

/**
 * The frame of both pages with topics: `tree` is in the panel, and `children` in the card. `back`
 * is for ExamHeader.
 */
export function TopicsFrame({ exam, title, back, panel, tree, children }) {
  const { t, i18n } = useTranslation();
  return (
    <div
      className={panel.isOpen ? 'shtemaran is-topics has-panel' : 'shtemaran is-topics'}
      lang={i18n.language}
    >
      <title>{title}</title>
      <ExamHeader back={back}>{exam.hasLanguageChoice && <LanguageSwitch />}</ExamHeader>
      <aside
        id={panel.id}
        className="shtemaran-panel"
        inert={!panel.isOpen}
        aria-label={t('topicList.title')}
      >
        <div className="shtemaran-panel-content">
          <header className="shtemaran-panel-head">
            <h2>{t('topicList.title')}</h2>
            <PanelButton
              {...panel.buttonProps}
              ref={panel.closeButtonRef}
              icon={ICONS.FIRST}
              label={t('topicList.hidePanel')}
              isIcon
            />
          </header>
          {tree}
        </div>
      </aside>
      <div className="shtemaran-work">
        <main className="shtemaran-card">{children}</main>
      </div>
    </div>
  );
}

/** The top of the card. It starts with the button of the panel while that is closed. */
export function TopicsHead({ panel, back, title, hint, children }) {
  const { t } = useTranslation();
  return (
    <header className="topics-top">
      {!panel.isOpen && (
        <PanelButton
          {...panel.buttonProps}
          ref={panel.openButtonRef}
          icon={ICONS.MENU}
          label={t('topicList.showPanel')}
          isIcon
        />
      )}
      {back}
      <div className="topics-top-text">
        <h2>{title}</h2>
        <p>{hint}</p>
      </div>
      {children}
    </header>
  );
}

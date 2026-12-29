import { useTranslation } from 'react-i18next';
import { NARROW_SCREEN } from '../../config/constants.js';
import { ICONS } from '../../config/icons.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { Blackboard } from '../blackboard/Blackboard.jsx';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { DownloadSheet } from '../print/DownloadSheet.jsx';
import { ChosenFilters } from './ChosenFilters.jsx';
import { PanelButton } from './PanelButton.jsx';
import { ShtemaranHeader } from './ShtemaranHeader.jsx';

/**
 * A question bank around the card with the open question (`children`). On wide screens `contents`
 * are in the panel on the left, and `filters` above the card. On narrower ones they are all in the
 * panel, which covers the page. `panel` is from usePanel, `panelTexts` are its { title, hide }, and
 * `clear` is the button that removes the filters. `chosen` and `onChange` are for ChosenFilters, and
 * `otherSide` for BoardSplit. A bank without filters has a `heading` above the card instead, and one
 * without `download` needs a `title`.
 */
export function BankFrame({
  exam,
  title,
  questions,
  page,
  panel,
  panelTexts,
  contents,
  heading,
  filters,
  clear,
  chosen,
  onChange,
  board,
  download,
  otherSide,
  children,
}) {
  const { t, i18n } = useTranslation();
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  const areFiltersInPanel = isNarrow && Boolean(filters);
  const toggleBoard = () => {
    panel.uncoverPage();
    board.toggle();
  };

  return (
    <div className={panel.isOpen ? 'shtemaran has-panel' : 'shtemaran'} lang={i18n.language}>
      {download ? <DownloadSheet exam={exam} download={download} /> : <title>{title}</title>}
      <ShtemaranHeader
        questions={questions}
        board={{ ...board, toggle: toggleBoard }}
        download={download}
      />

      <aside
        id={panel.id}
        className="shtemaran-panel"
        inert={!panel.isOpen}
        aria-label={panelTexts.title}
      >
        <div className="shtemaran-panel-content">
          {areFiltersInPanel ? (
            filters
          ) : (
            <header className="shtemaran-panel-head">
              <h2>{panelTexts.title}</h2>
              <PanelButton
                {...panel.buttonProps}
                ref={panel.closeButtonRef}
                icon={ICONS.FIRST}
                label={panelTexts.hide}
                isIcon
              />
            </header>
          )}
          {contents}
          {areFiltersInPanel && (
            <footer className="shtemaran-panel-footer">
              {clear}
              <button type="button" className="button is-primary" onClick={panel.toggle}>
                {t('modal.close')}
              </button>
            </footer>
          )}
        </div>
      </aside>

      <div className="shtemaran-work">
        {areFiltersInPanel ? (
          <div className="shtemaran-bar">
            <PanelButton {...panel.buttonProps} icon={ICONS.FILTERS} label={t('filters.title')} />
            <ChosenFilters chosen={chosen} onChange={onChange} />
          </div>
        ) : (
          <div className="shtemaran-bar">
            {!panel.isOpen && (
              <PanelButton
                {...panel.buttonProps}
                ref={panel.openButtonRef}
                icon={ICONS.MENU}
                label={panelTexts.title}
                isIcon
              />
            )}
            {heading}
            {filters}
            {clear}
          </div>
        )}
        <div className="shtemaran-desk">
          <BoardSplit
            blackboard={board.isOpen && <Blackboard board={board} page={page} />}
            onClose={board.close}
            otherSide={otherSide}
          >
            <main className="shtemaran-card">{children}</main>
          </BoardSplit>
        </div>
      </div>
    </div>
  );
}

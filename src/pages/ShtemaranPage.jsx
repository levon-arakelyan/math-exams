import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Blackboard } from '../components/blackboard/Blackboard.jsx';
import { BoardSplit } from '../components/blackboard/BoardSplit.jsx';
import { Notice } from '../components/Notice.jsx';
import { DownloadSheet } from '../components/print/DownloadSheet.jsx';
import { BookContents } from '../components/shtemaran/BookContents.jsx';
import { ChosenFilters } from '../components/shtemaran/ChosenFilters.jsx';
import { ExerciseSheet } from '../components/shtemaran/ExerciseSheet.jsx';
import { LessonPanel } from '../components/shtemaran/LessonPanel.jsx';
import { PanelButton } from '../components/shtemaran/PanelButton.jsx';
import { ShtemaranFilters } from '../components/shtemaran/ShtemaranFilters.jsx';
import { ShtemaranHeader } from '../components/shtemaran/ShtemaranHeader.jsx';
import { NARROW_SCREEN } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { ICONS } from '../config/icons.js';
import { useAnswerSide } from '../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../hooks/useAnswerWindow.js';
import { useArrowKeys } from '../hooks/useArrowKeys.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useDownload } from '../hooks/useDownload.js';
import { useFilterNames } from '../hooks/useFilterNames.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePanel } from '../hooks/usePanel.js';
import { useShtemaran } from '../hooks/useShtemaran.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

const PANEL_ID = 'shtemaran-panel';

/** The question bank of an exam with printed books. */
export function ShtemaranPage() {
  const exam = findExam(useParams().examId);
  return (
    <LanguageScope language={exam.language}>
      <Shtemaran exam={exam} />
    </LanguageScope>
  );
}

/**
 * On wide screens the chapters are on the left and the other filters above the exercise. On narrower
 * ones they are all in the panel, which covers the page.
 */
function Shtemaran({ exam }) {
  const { t, i18n } = useTranslation();
  const bank = useShtemaran(exam);
  const chosen = useFilterNames(exam, bank.filters, bank.books);
  const download = useDownload(bank.pages, chosen);
  const board = useBlackboard();
  const answerWindow = useAnswerWindow(bank.page, board);
  const answerSide = useAnswerSide(answerWindow);
  const isNarrow = useMediaQuery(NARROW_SCREEN);
  const [topicId, setTopicId] = useState(null);

  // The panel is closed where it would cover the exercise, or leave little room beside the
  // blackboard or the window with the questions, until it is asked for.
  const panel = usePanel(PANEL_ID, !isNarrow && !board.isBeside && !answerWindow.isOpen);
  const toggleBoard = () => {
    panel.uncoverPage();
    board.toggle();
  };

  const toggleAnswers = () => {
    panel.uncoverPage();
    answerWindow.toggle();
  };

  const choosePlace = (place) => {
    bank.setPlace(place);
    if (isNarrow && place?.section) panel.uncoverPage();
  };
  useArrowKeys({
    onLeft: () => bank.goTo(bank.index - 1),
    onRight: () => bank.goTo(bank.index + 1),
  });

  const clear = (
    <button type="button" className="button clear-filters" onClick={bank.clear}>
      {t('filters.clear')}
    </button>
  );
  const filters = <ShtemaranFilters exam={exam} filters={bank.filters} onChange={bank.change} />;

  return (
    <div
      className={panel.isOpen ? 'shtemaran has-panel' : 'shtemaran'}
      lang={i18n.language}
    >
      <DownloadSheet exam={exam} download={download} />
      <ShtemaranHeader
        questions={bank.questions}
        board={{ ...board, toggle: toggleBoard }}
        download={download}
      />

      <aside
        id={PANEL_ID}
        className="shtemaran-panel"
        inert={!panel.isOpen}
        aria-label={t('shtemaran.contents')}
      >
        <div className="shtemaran-panel-content">
          {isNarrow ? (
            filters
          ) : (
            <header className="shtemaran-panel-head">
              <h2>{t('shtemaran.contents')}</h2>
              <PanelButton
                {...panel.buttonProps}
                ref={panel.closeButtonRef}
                icon={ICONS.FIRST}
                label={t('shtemaran.hideContents')}
                isIcon
              />
            </header>
          )}
          <BookContents books={bank.books} place={bank.filters.id} onChoose={choosePlace} />
          {isNarrow && (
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
        {isNarrow ? (
          <div className="shtemaran-bar">
            <PanelButton {...panel.buttonProps} icon={ICONS.FILTERS} label={t('filters.title')} />
            <ChosenFilters chosen={chosen} onChange={bank.change} />
          </div>
        ) : (
          <div className="shtemaran-bar">
            {!panel.isOpen && (
              <PanelButton
                {...panel.buttonProps}
                ref={panel.openButtonRef}
                icon={ICONS.MENU}
                label={t('shtemaran.contents')}
                isIcon
              />
            )}
            {filters}
            {clear}
          </div>
        )}
        <div className="shtemaran-desk">
          <BoardSplit
            blackboard={board.isOpen && <Blackboard board={board} page={bank.page} />}
            onClose={board.close}
            otherSide={answerSide}
          >
            <main className="shtemaran-card">
              {bank.isLoaded ? (
                <ExerciseSheet
                  exam={exam}
                  bank={bank}
                  answerWindow={{ ...answerWindow, toggle: toggleAnswers }}
                  clear={clear}
                  onOpenTopic={setTopicId}
                />
              ) : (
                <Notice isError={Boolean(bank.error)}>
                  {t(bank.error ? 'app.loadError' : 'app.loading')}
                </Notice>
              )}
            </main>
          </BoardSplit>
        </div>
      </div>
      {topicId && (
        <LessonPanel key={topicId} exam={exam} topicId={topicId} onClose={() => setTopicId(null)} />
      )}
    </div>
  );
}

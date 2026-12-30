import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { Notice } from '../components/Notice.jsx';
import { BankFrame } from '../components/shtemaran/BankFrame.jsx';
import { BookContents } from '../components/shtemaran/BookContents.jsx';
import { ExerciseSheet } from '../components/shtemaran/ExerciseSheet.jsx';
import { LessonPanel } from '../components/shtemaran/LessonPanel.jsx';
import { ShtemaranFilters } from '../components/shtemaran/ShtemaranFilters.jsx';
import { BANK_PANEL_ID, NARROW_SCREEN } from '../config/constants.js';
import { findExam } from '../config/exams.js';
import { useAnswerSide } from '../hooks/useAnswerSide.jsx';
import { useAnswerWindow } from '../hooks/useAnswerWindow.js';
import { useArrowKeys } from '../hooks/useArrowKeys.js';
import { useBlackboard } from '../hooks/useBlackboard.js';
import { useDownload } from '../hooks/useDownload.js';
import { useFilterNames } from '../hooks/useFilterNames.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { usePanel } from '../hooks/usePanel.js';
import { SharedProgress } from '../hooks/useProgress.jsx';
import { useShtemaran } from '../hooks/useShtemaran.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

/** The question bank of an exam with printed books. The others have ExamPage. */
export function ShtemaranPage() {
  const exam = findExam(useParams().examId);
  return (
    <LanguageScope language={exam.language}>
      <Shtemaran exam={exam} />
    </LanguageScope>
  );
}

/** The chapters are in the panel. */
function Shtemaran({ exam }) {
  const { t } = useTranslation();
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
  const panel = usePanel(BANK_PANEL_ID, !isNarrow && !board.isBeside && !answerWindow.isOpen);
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

  return (
    <SharedProgress copies={bank.copies}>
      <BankFrame
        exam={exam}
        questions={bank.questions}
        page={bank.page}
        panel={panel}
        panelTexts={{ title: t('shtemaran.contents'), hide: t('shtemaran.hideContents') }}
        contents={
          <BookContents books={bank.books} place={bank.filters.id} onChoose={choosePlace} />
        }
        filters={<ShtemaranFilters exam={exam} filters={bank.filters} onChange={bank.change} />}
        clear={clear}
        chosen={chosen}
        onChange={bank.change}
        board={board}
        download={download}
        otherSide={answerSide}
      >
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
        {topicId && (
          <LessonPanel key={topicId} exam={exam} topicId={topicId} onClose={() => setTopicId(null)} />
        )}
      </BankFrame>
    </SharedProgress>
  );
}

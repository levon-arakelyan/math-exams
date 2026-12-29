import { useTranslation } from 'react-i18next';
import { BLANK_SIDE, NUMBER_STATE, TEST_VIEW } from '../../config/tests.js';
import { getNumberState } from '../../services/test-blank.js';
import { useAnswerSide } from '../../hooks/useAnswerSide.jsx';
import { BoardSplit } from '../blackboard/BoardSplit.jsx';
import { AnswerBlank } from './AnswerBlank.jsx';
import { Booklet } from './Booklet.jsx';
import { NoteField } from './NoteField.jsx';
import { ViewSwitch } from './ViewSwitch.jsx';

/** The states that the numbers have a color for */
const LEGEND = [NUMBER_STATE.COPIED, NUMBER_STATE.NOTED];

/**
 * The booklet and the answer blank, side by side. An open `blackboard` or `answerWindow` (from
 * useAnswerWindow) takes the place of the blank.
 * On narrower screens only one of them is visible. `answers` are those that count on the blank now.
 */
export function TestSheets({
  pages,
  blank,
  booklet,
  answerWindow,
  marks,
  answers,
  notes,
  onMark,
  onNote,
  blackboard,
  onCloseBlackboard,
}) {
  const { t } = useTranslation();
  const { view, setView, openQuestion } = booklet;
  const answerSide = useAnswerSide(answerWindow, 'booklet');
  const count = (
    <span className="filled-count">
      {t('tests.points', { points: Object.keys(answers).length, max: blank.answerKeys.length })}
    </span>
  );
  const views = [
    { id: TEST_VIEW.BOOKLET, name: t('tests.bookletShort') },
    {
      id: TEST_VIEW.BLANK,
      name: (
        <>
          {t('tests.blankShort')} {count}
        </>
      ),
    },
  ];
  const blankSide = {
    id: TEST_VIEW.BLANK,
    content: (
      <div className="run-card run-blank">
        <header>
          <h2>{t('tests.blank')}</h2>
          {count}
        </header>
        <AnswerBlank blank={blank} marks={marks} onChange={onMark} onOpen={openQuestion} />
      </div>
    ),
    sizes: BLANK_SIDE,
    dividerLabel: t('tests.divider'),
    showLabel: t('tests.showBlank'),
  };

  return (
    <>
      <ViewSwitch label={t('tests.views')} views={views} value={view} onChange={setView} />
      <main className="run-desk" data-view={view}>
        <BoardSplit blackboard={blackboard} onClose={onCloseBlackboard} otherSide={answerSide ?? blankSide}>
          <div className="run-card run-booklet">
            <Booklet
              pages={pages}
              booklet={booklet}
              answerWindow={answerWindow}
              numbers={pages.flatMap(({ questions }) => questions.map(({ number }) => number))}
              getStatus={(number) => getNumberState(blank, number, answers, notes)}
              getStatusName={(state) => t(`tests.numberStates.${state}`)}
              canCloseNumbers
              legend={
                <p className="number-legend">
                  {LEGEND.map((state) => (
                    <span key={state} className={`is-${state}`}>
                      {t(`tests.numberStates.${state}`)}
                    </span>
                  ))}
                </p>
              }
              renderAnswer={(question) => (
                <NoteField question={question} notes={notes} answers={answers} onChange={onNote} />
              )}
            />
          </div>
        </BoardSplit>
      </main>
    </>
  );
}

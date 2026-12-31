import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate, useParams } from 'react-router';
import { BankQuestionCard } from '../components/exam-tests/BankQuestionCard.jsx';
import { ExamSelectionSummary } from '../components/exam-tests/ExamSelectionSummary.jsx';
import { SkillPicker } from '../components/exam-tests/SkillPicker.jsx';
import { LimitWarning } from '../components/new-test/LimitWarning.jsx';
import { RandomPicker } from '../components/new-test/RandomPicker.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ViewSwitch } from '../components/tests/ViewSwitch.jsx';
import { SELECTION_VIEW } from '../config/created-tests.js';
import { EXAM_SELECTION } from '../config/exam-tests.js';
import { findExam } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { useExamBank } from '../hooks/useExamBank.js';
import { useExamSelection } from '../hooks/useExamSelection.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

const { PLACE, SHOWN } = EXAM_SELECTION;

/** The user chooses questions of the bank for a new test of SAT or ACT. */
export function NewExamTestPage() {
  const { examId } = useParams();
  return (
    <LanguageScope language={findExam(examId).language}>
      <NewTest key={examId} exam={findExam(examId)} />
    </LanguageScope>
  );
}

function NewTest({ exam }) {
  const { t } = useTranslation();
  const bank = useExamBank(exam);
  const selection = useExamSelection(bank);
  const title = t('newTest.title');
  const address = generatePath(ROUTES.TESTS, { examId: exam.id });
  return (
    <TestsFrame title={title} back={{ to: address }} language={exam.language}>
      <TestHead title={title} backTo={address} />
      {selection ? (
        <Selection exam={exam} items={bank.items} selection={selection} />
      ) : (
        <Notice isError={Boolean(bank.error)}>
          {t(bank.error ? 'examTests.loadError' : 'app.loading')}
        </Notice>
      )}
    </TestsFrame>
  );
}

function Selection({ exam, items, selection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [place, setPlace] = useState(PLACE);
  /** The only question that is shown, after it was opened in the summary */
  const [openId, setOpenId] = useState(null);
  const [shown, setShown] = useState(SHOWN);
  const [view, setView] = useState(SELECTION_VIEW.EXERCISES);
  const { isChosen, canAdd } = selection;
  const inPlace = items.filter((item) =>
    openId
      ? item.id === openId
      : Object.entries(place).every(([part, value]) => !value || item[part] === value),
  );
  const limitText = t('examTests.newTest.testIsFull', { max: selection.max });

  const changePlace = (next, id = null) => {
    setPlace(next);
    setOpenId(id);
    setShown(SHOWN);
  };
  const openQuestion = ({ id, domain, skill, difficulty }) => {
    changePlace({ domain, skill, difficulty }, id);
    setView(SELECTION_VIEW.EXERCISES);
    window.scrollTo(0, 0);
  };
  const toggle = (item) => {
    if (isChosen(item.id)) return () => selection.remove(item.id);
    return canAdd ? () => selection.add(item) : undefined;
  };
  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(generatePath(ROUTES.TEST, { examId: exam.id, testId: selection.create() }));

  return (
    <div className="new-test" data-view={view}>
      <ViewSwitch
        label={t('examTests.newTest.views')}
        views={[
          { id: SELECTION_VIEW.EXERCISES, name: t('examTests.questions') },
          {
            id: SELECTION_VIEW.SUMMARY,
            name: (
              <>
                {t('newTest.views.summary')}
                <span className="tab-count">{selection.chosen.length}</span>
              </>
            ),
          },
        ]}
        value={view}
        onChange={setView}
      />
      <section className="new-test-main">
        <SkillPicker domains={exam.domains} place={place} onChange={changePlace} />
        {openId ? (
          <button type="button" className="link-button" onClick={() => changePlace(place)}>
            {t('examTests.newTest.showAll')}
          </button>
        ) : (
          <RandomPicker
            // What was added before was from another place.
            key={Object.values(place).join()}
            texts="examTests.newTest"
            countAdded={({ length }) => length}
            isDisabled={!canAdd || inPlace.every(({ id }) => isChosen(id))}
            onAdd={(count) => selection.addRandom(inPlace, count)}
          />
        )}
        <LimitWarning isAtLimit={!canAdd} text={limitText} />
        {inPlace.slice(0, shown).map((item) => (
          <BankQuestionCard
            key={item.id}
            item={item}
            isChosen={isChosen(item.id)}
            isUsed={selection.isUsed(item.id)}
            onToggle={toggle(item)}
            reason={isChosen(item.id) || canAdd ? undefined : limitText}
          />
        ))}
        {inPlace.length === 0 && <Notice>{t('examTests.newTest.nothingFound')}</Notice>}
        {inPlace.length > shown && (
          <button type="button" className="button" onClick={() => setShown(shown + SHOWN)}>
            {t('examTests.newTest.showMore', { count: inPlace.length - shown })}
          </button>
        )}
      </section>
      <ExamSelectionSummary
        exam={exam}
        selection={selection}
        onOpen={openQuestion}
        onCreate={create}
      />
    </div>
  );
}

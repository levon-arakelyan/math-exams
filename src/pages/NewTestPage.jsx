import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { ExerciseCard } from '../components/new-test/ExerciseCard.jsx';
import { LimitWarning } from '../components/new-test/LimitWarning.jsx';
import { PlacePicker } from '../components/new-test/PlacePicker.jsx';
import { RandomPicker } from '../components/new-test/RandomPicker.jsx';
import { SelectionSummary } from '../components/new-test/SelectionSummary.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ViewSwitch } from '../components/tests/ViewSwitch.jsx';
import { SELECTION, SELECTION_VIEW } from '../config/created-tests.js';
import { findExam, MIASNAKAN_ID } from '../config/exams.js';
import { ROUTES } from '../config/routes.js';
import { TEST_LANGUAGE } from '../config/tests.js';
import { useTestSelection } from '../hooks/useTestSelection.js';
import { useUsedExercises } from '../hooks/useUsedExercises.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getBooks, getIdParts } from '../services/exercises.js';

const EXAM = findExam(MIASNAKAN_ID);
const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: MIASNAKAN_ID });

/** The user chooses exercises of the books for a new test. */
export function NewTestPage() {
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      <NewTest />
    </LanguageScope>
  );
}

function NewTest() {
  const { t } = useTranslation();
  const { questions, usedIds, error } = useUsedExercises();
  const selection = useTestSelection(questions, usedIds);
  const title = t('newTest.title');
  return (
    <TestsFrame title={title} back={{ to: TESTS_ADDRESS }}>
      <TestHead title={title} backTo={TESTS_ADDRESS} />
      {selection ? (
        <Selection questions={questions} selection={selection} />
      ) : (
        <Notice isError={Boolean(error)}>
          {t(error ? 'tests.created.loadError' : 'app.loading')}
        </Notice>
      )}
    </TestsFrame>
  );
}

function Selection({ questions, selection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [place, setPlace] = useState(SELECTION.PLACE);
  const [view, setView] = useState(SELECTION_VIEW.EXERCISES);
  const books = useMemo(() => getBooks(EXAM, questions), [questions]);
  const isInPlace = ({ id }) => {
    const parts = getIdParts(id);
    return Object.entries(place).every(([part, number]) => !number || parts[part] === number);
  };
  const exercises = selection.exercises.filter(isInPlace);
  const { isChosen, canAdd } = selection;
  const hasMore = exercises.some(({ id, kind }) => !isChosen(id) && canAdd(kind));

  const toggle = (page) => {
    if (isChosen(page.id)) return () => selection.remove(page.id);
    return canAdd(page.kind) ? () => selection.add(page) : undefined;
  };
  const getReason = ({ id, kind }) => {
    if (isChosen(id) || canAdd(kind)) return undefined;
    return selection.isKindFull(kind)
      ? t('newTest.kindIsFull')
      : t('newTest.testIsFull', { max: SELECTION.MAX_POINTS });
  };
  const openExercise = (exercisePlace) => {
    setPlace(exercisePlace);
    setView(SELECTION_VIEW.EXERCISES);
    window.scrollTo(0, 0);
  };
  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(generatePath(ROUTES.TEST, { examId: MIASNAKAN_ID, testId: selection.create() }));

  return (
    <div className="new-test" data-view={view}>
      <ViewSwitch
        label={t('newTest.views.label')}
        views={[
          { id: SELECTION_VIEW.EXERCISES, name: t('newTest.views.exercises') },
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
        <PlacePicker books={books} place={place} onChange={setPlace} />
        <RandomPicker
          // What was added before was from another place.
          key={Object.values(place).join()}
          isDisabled={!hasMore || Boolean(place.number)}
          onAdd={(count) => selection.addRandom(exercises, count)}
        />
        <LimitWarning isAtLimit={selection.isAtLimit} />
        {/* Whole chapters have hundreds of exercises. */}
        {place.section ? (
          exercises.map((page) => (
            <ExerciseCard
              key={page.id}
              page={page}
              isChosen={isChosen(page.id)}
              isUsed={selection.isUsed(page.id)}
              onToggle={toggle(page)}
              reason={getReason(page)}
            />
          ))
        ) : (
          <Notice>{t('newTest.chooseSection')}</Notice>
        )}
      </section>
      <SelectionSummary
        selection={selection}
        onOpen={openExercise}
        onCreate={create}
      />
    </div>
  );
}

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, useNavigate } from 'react-router';
import { PaperSummary } from '../components/atestavorum/PaperSummary.jsx';
import { QuestionCard } from '../components/atestavorum/QuestionCard.jsx';
import { TopicPicker } from '../components/atestavorum/TopicPicker.jsx';
import { LimitWarning } from '../components/new-test/LimitWarning.jsx';
import { RandomPicker } from '../components/new-test/RandomPicker.jsx';
import { Notice } from '../components/Notice.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { ViewSwitch } from '../components/tests/ViewSwitch.jsx';
import { findAnyExam } from '../config/all-exams.js';
import { PAPER_SELECTION } from '../config/atestavorum-created.js';
import { ATESTAVORUM, ATESTAVORUM_ID } from '../config/atestavorum.js';
import { EXERCISE } from '../config/constants.js';
import { SELECTION_VIEW } from '../config/created-tests.js';
import { ROUTES } from '../config/routes.js';
import { usePaperBank } from '../hooks/usePaperBank.js';
import { usePaperSelection } from '../hooks/usePaperSelection.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getExamTopics, groupTopics } from '../services/topic-list.js';
import { getTopicName } from '../services/topic-structure.js';

const TESTS_ADDRESS = generatePath(ROUTES.TESTS, { examId: ATESTAVORUM_ID });

/** The user chooses questions of the bank for a new test for teachers. */
export function NewAtestavorumPage() {
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <NewTest />
    </LanguageScope>
  );
}

function NewTest() {
  const { t } = useTranslation();
  const { items, usedIds, error } = usePaperBank();
  const selection = usePaperSelection(items, usedIds);
  const title = t('newTest.title');
  return (
    <TestsFrame title={title} back={{ to: TESTS_ADDRESS }}>
      <TestHead title={title} backTo={TESTS_ADDRESS} />
      {selection ? (
        <Selection items={items} selection={selection} />
      ) : (
        <Notice isError={Boolean(error)}>
          {t(error ? 'atestavorum.created.loadError' : 'app.loading')}
        </Notice>
      )}
    </TestsFrame>
  );
}

function Selection({ items, selection }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [place, setPlace] = useState(PAPER_SELECTION.PLACE);
  const [view, setView] = useState(SELECTION_VIEW.EXERCISES);
  const exam = findAnyExam(ATESTAVORUM_ID);
  const groups = groupTopics(exam, getExamTopics(exam));
  const inTopic = items.filter(({ topicId }) => topicId === place.topicId);
  const inPlace = items.filter((item) =>
    Object.entries(place).every(([part, value]) => !value || item[part] === value),
  );
  const { isChosen, canAdd } = selection;
  const hasMore = inPlace.some(({ id, type }) => !isChosen(id) && canAdd(type));
  const limitText = t('atestavorum.newTest.testIsFull', { max: PAPER_SELECTION.MAX_QUESTIONS });

  const toggle = (item) => {
    if (isChosen(item.id)) return () => selection.remove(item.id);
    return canAdd(item.type) ? () => selection.add(item) : undefined;
  };
  const getReason = ({ id, type }) => {
    if (isChosen(id) || canAdd(type)) return undefined;
    return selection.isTypeFull(type) ? t('atestavorum.newTest.typeIsFull') : limitText;
  };
  /** The numbers that a question has in the lists of the page, as 5.2.7, and the name of its topic */
  const getPlace = ({ category, topicId, number }) => {
    const group = groups.find((one) => one.category === category);
    const topicNumber = group.topics.findIndex(({ id }) => id === topicId) + 1;
    return {
      code: [group.number, topicNumber, number].join(EXERCISE.PLACE_SEPARATOR),
      name: [getTopicName(topicId, i18n.language), t('atestavorum.question', { number })].join(', '),
    };
  };
  const openQuestion = ({ category, topicId, number }) => {
    setPlace({ category, topicId, number });
    setView(SELECTION_VIEW.EXERCISES);
    window.scrollTo(0, 0);
  };
  // The page of the test adds it to the list, as it does with a shared link.
  const create = () =>
    navigate(generatePath(ROUTES.TEST, { examId: ATESTAVORUM_ID, testId: selection.create() }));

  return (
    <div className="new-test" data-view={view}>
      <ViewSwitch
        label={t('atestavorum.newTest.views.label')}
        views={[
          { id: SELECTION_VIEW.EXERCISES, name: t('atestavorum.newTest.views.questions') },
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
        <TopicPicker groups={groups} items={inTopic} place={place} onChange={setPlace} />
        <RandomPicker
          // What was added before was from another place.
          key={Object.values(place).join()}
          texts="atestavorum.newTest"
          countAdded={({ length }) => length}
          isDisabled={!hasMore || Boolean(place.number)}
          onAdd={(count) => selection.addRandom(inPlace, count)}
        />
        <LimitWarning isAtLimit={selection.isAtLimit} text={limitText} />
        {place.topicId ? (
          inPlace.map((item) => (
            <QuestionCard
              key={item.id}
              item={item}
              isChosen={isChosen(item.id)}
              isUsed={selection.isUsed(item.id)}
              onToggle={toggle(item)}
              reason={getReason(item)}
            />
          ))
        ) : (
          <Notice>{t('atestavorum.newTest.chooseTopic')}</Notice>
        )}
      </section>
      <PaperSummary
        selection={selection}
        limitText={limitText}
        getPlace={getPlace}
        onOpen={openQuestion}
        onCreate={create}
      />
    </div>
  );
}

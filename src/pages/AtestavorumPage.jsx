import { useTranslation } from 'react-i18next';
import { CreatePaperButton } from '../components/atestavorum/CreatePaperButton.jsx';
import { PaperLink } from '../components/atestavorum/PaperLink.jsx';
import { Notice } from '../components/Notice.jsx';
import { FittedSwitch } from '../components/tests/FittedSwitch.jsx';
import { RemoveTest } from '../components/tests/RemoveTest.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { PAPERS_TAB_KEY, PAPERS_TABS } from '../config/atestavorum-created.js';
import { ATESTAVORUM, ATESTAVORUM_TESTS } from '../config/atestavorum.js';
import { TESTS_TAB } from '../config/created-tests.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { usePaperBank } from '../hooks/usePaperBank.js';
import { getPaperName } from '../i18n/getPaperName.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { createdPapers } from '../storage/created-tests.js';

/** The real tests for the qualification of teachers, and on another tab those made from the bank. */
export function AtestavorumPage() {
  return (
    <LanguageScope language={ATESTAVORUM.LANGUAGE}>
      <Tests />
    </LanguageScope>
  );
}

function Tests() {
  const { t } = useTranslation();
  const [tab, setTab] = usePageState(PAPERS_TAB_KEY, TESTS_TAB.REAL);
  const bank = usePaperBank();
  const isCreated = tab === TESTS_TAB.CREATED;
  const counts = {
    [TESTS_TAB.REAL]: ATESTAVORUM_TESTS.length,
    [TESTS_TAB.CREATED]: bank.tests?.length,
  };
  const views = PAPERS_TABS.map((id) => ({
    id,
    name: (
      <>
        {t(`atestavorum.tabs.${id}`)}
        {/* Unknown while the tests load */}
        {counts[id] !== undefined && <span className="tab-count">{counts[id]}</span>}
      </>
    ),
  }));
  return (
    <TestsFrame title={t('atestavorum.title')}>
      <TestHead title={t('atestavorum.title')} />
      <section className="test-bank">
        <header>
          <FittedSwitch label={t('tests.tabsLabel')} views={views} value={tab} onChange={setTab} />
        </header>
        <div className="test-bank-title">
          <h3>{t(`atestavorum.listTitles.${tab}`)}</h3>
          {/* Without tests, the button is below the text that explains them. */}
          {isCreated && bank.tests?.length > 0 && <CreatePaperButton bank={bank} />}
        </div>
        {isCreated ? (
          <CreatedPapers bank={bank} />
        ) : (
          <List>
            {ATESTAVORUM_TESTS.map((test) => (
              <PaperLink key={test.id} test={test} name={t('tests.date', test)} />
            ))}
          </List>
        )}
      </section>
    </TestsFrame>
  );
}

function List({ children }) {
  return (
    <div className="test-years">
      <section className="test-year is-wide is-separate">
        <ul>{children}</ul>
      </section>
    </div>
  );
}

function CreatedPapers({ bank }) {
  const { t } = useTranslation();
  const { tests, error } = bank;
  if (!tests) return <Notice>{t('app.loading')}</Notice>;
  return (
    <>
      {error && <Notice isError>{t('atestavorum.created.loadError')}</Notice>}
      {tests.length === 0 ? (
        <div className="test-empty">
          <p>{t('atestavorum.created.empty')}</p>
          <CreatePaperButton bank={bank} />
        </div>
      ) : (
        <List>
          {tests.map((test) => {
            const name = getPaperName(t, test);
            return (
              <PaperLink key={test.id} test={test} name={name}>
                <RemoveTest name={name} onRemove={() => createdPapers.remove(test.id)} />
              </PaperLink>
            );
          })}
        </List>
      )}
    </>
  );
}

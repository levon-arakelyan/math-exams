import { useTranslation } from 'react-i18next';
import { CreatedTests } from '../components/tests/CreatedTests.jsx';
import { CreateTestButton } from '../components/tests/CreateTestButton.jsx';
import { FittedSwitch } from '../components/tests/FittedSwitch.jsx';
import { MockTests } from '../components/tests/MockTests.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestLink } from '../components/tests/TestLink.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { TESTS_TAB, TESTS_TAB_KEY } from '../config/created-tests.js';
import { MOCK_TESTS, TEST_LANGUAGE, TEST_YEARS, TESTS } from '../config/tests.js';
import { usePageState } from '../hooks/usePageState.jsx';
import { useTestCreation } from '../hooks/useTestCreation.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';

/**
 * All real tests, by the year and the month of the exam, and on other tabs those with new questions and
 * those made from the books.
 */
export function TestsPage() {
  return (
    <LanguageScope language={TEST_LANGUAGE}>
      <Tests />
    </LanguageScope>
  );
}

function Tests() {
  const { t } = useTranslation();
  const [tab, setTab] = usePageState(TESTS_TAB_KEY, TESTS_TAB.REAL);
  const creation = useTestCreation();
  const isCreated = tab === TESTS_TAB.CREATED;
  const counts = {
    [TESTS_TAB.REAL]: TESTS.length,
    [TESTS_TAB.MOCK]: MOCK_TESTS.length,
    [TESTS_TAB.CREATED]: creation.tests?.length,
  };
  const views = Object.values(TESTS_TAB).map((id) => ({
    id,
    name: (
      <>
        {t(`tests.tabs.${id}`)}
        {/* Unknown while the tests load */}
        {counts[id] !== undefined && <span className="tab-count">{counts[id]}</span>}
      </>
    ),
  }));
  return (
    <TestsFrame title={t('tests.title')}>
      <TestHead title={t('tests.title')} />
      <section className="test-bank">
        <header>
          <FittedSwitch
            label={t('tests.tabsLabel')}
            views={views}
            value={tab}
            onChange={setTab}
          />
        </header>
        <div className="test-bank-title">
          <h3>{t(`tests.listTitles.${tab}`)}</h3>
          {/* Without tests, the button is below the text that explains them. */}
          {isCreated && creation.tests?.length > 0 && (
            <CreateTestButton creation={creation} />
          )}
        </div>
        {isCreated && <CreatedTests creation={creation} />}
        {tab === TESTS_TAB.MOCK && <MockTests />}
        {tab === TESTS_TAB.REAL && (
          <div className="test-years">
            {TEST_YEARS.map((item) => (
              <Year key={item.year} {...item} />
            ))}
          </div>
        )}
      </section>
    </TestsFrame>
  );
}

/** A year with several exams takes the whole width, with its months next to each other. */
function Year({ year, dates }) {
  const { t } = useTranslation();
  return (
    <section className={dates.length > 1 ? 'test-year is-wide' : 'test-year'}>
      <h4>{t('tests.date', { year })}</h4>
      <div className="test-months">
        {dates.map(({ id, month, tests }) => (
          <div key={id}>
            {month && <h5>{t(`tests.months.${month}`)}</h5>}
            <ul>
              {tests.map((test) => (
                <TestLink key={test.id} test={test} name={t('tests.variant', test)} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

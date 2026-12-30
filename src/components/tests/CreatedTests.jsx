import { useTranslation } from 'react-i18next';
import { getTestDetails } from '../../i18n/getTestName.js';
import { removeCreatedTest } from '../../storage/created-tests.js';
import { Notice } from '../Notice.jsx';
import { CreateTestButton } from './CreateTestButton.jsx';
import { RemoveTest } from './RemoveTest.jsx';
import { TestLink } from './TestLink.jsx';

/** The tests made from the books. `creation` is from useTestCreation. */
export function CreatedTests({ creation }) {
  const { t } = useTranslation();
  const { tests, hasFailed } = creation;
  if (!tests) return <Notice>{t('app.loading')}</Notice>;
  return (
    <>
      {hasFailed && <Notice isError>{t('tests.created.loadError')}</Notice>}
      {tests.length === 0 ? (
        <div className="test-empty">
          <p>{t('tests.created.empty')}</p>
          <CreateTestButton creation={creation} />
        </div>
      ) : (
        <div className="test-years">
          <section className="test-year is-wide is-separate">
            <ul>
              {tests.map((test) => (
                <TestLink key={test.id} test={test} name={getTestDetails(t, test)}>
                  <RemoveTest
                    name={getTestDetails(t, test)}
                    onRemove={() => removeCreatedTest(test.id)}
                  />
                </TestLink>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

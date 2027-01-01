import { useTranslation } from 'react-i18next';
import { MOCK_TESTS } from '../../config/tests.js';
import { TestLink } from './TestLink.jsx';

/** The practice tests with new questions */
export function MockTests() {
  const { t } = useTranslation();
  return (
    <div className="test-years">
      <section className="test-year is-wide is-separate">
        <ul>
          {MOCK_TESTS.map((test) => (
            <TestLink key={test.id} test={test} name={t('tests.mock.listName', test)} />
          ))}
        </ul>
      </section>
    </div>
  );
}

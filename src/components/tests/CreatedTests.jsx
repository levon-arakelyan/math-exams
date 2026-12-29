import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ICONS } from '../../config/icons.js';
import { getTestDetails } from '../../i18n/getTestName.js';
import { removeCreatedTest } from '../../storage/created-tests.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { TestLink } from './TestLink.jsx';

/** The tests made from the books. `creation` is from useTestCreation. */
export function CreatedTests({ creation: { tests, hasFailed, isUsedUp } }) {
  const { t } = useTranslation();
  if (!tests) return <Notice>{t('app.loading')}</Notice>;
  return (
    <>
      {hasFailed && <Notice isError>{t('tests.created.loadError')}</Notice>}
      {isUsedUp && <Notice>{t('tests.created.usedUp')}</Notice>}
      {tests.length === 0 ? (
        <p className="test-empty">{t('tests.created.empty')}</p>
      ) : (
        <div className="test-years">
          <section className="test-year is-wide is-created">
            <ul>
              {tests.map((test) => (
                <TestLink key={test.id} test={test} name={getTestDetails(t, test)}>
                  <RemoveTest test={test} />
                </TestLink>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}

function RemoveTest({ test }) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const name = getTestDetails(t, test);
  const label = t('tests.created.remove', { name });
  return (
    <>
      <button
        type="button"
        className="test-download"
        aria-haspopup="dialog"
        aria-label={label}
        title={label}
        onClick={() => setIsOpen(true)}
      >
        <FontAwesomeIcon icon={ICONS.CLEAR} />
      </button>
      {isOpen && (
        <Modal
          title={t('tests.created.removeTitle')}
          submitText={t('tests.created.removeSubmit')}
          hasCancel
          onSubmit={() => removeCreatedTest(test.id)}
          onClose={() => setIsOpen(false)}
        >
          <p>{t('tests.created.removeNote', { name })}</p>
        </Modal>
      )}
    </>
  );
}

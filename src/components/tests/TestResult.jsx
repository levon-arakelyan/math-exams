import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { QUESTION_TYPE, SCORE, TEST_TIME } from '../../config/tests.js';
import { findSection, getFinalAnswers, getStatementKeys } from '../../services/test-blank.js';
import { getAnswerStatus, scoreTest } from '../../services/test-score.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { formatAnswer } from './formatAnswer.js';
import { TestSheets } from './TestSheets.jsx';

/** The points, the questions with the given and the correct answers, and the blank as it was handed in. */
export function TestResult({ name, pages, answers, session, onRestart }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isRestarting, setIsRestarting] = useState(false);
  const { startedAt, finishedAt, marks } = session;
  const given = getFinalAnswers(marks);
  const { sections, points, max, scaled, scaledMax } = scoreTest(given, answers);
  const scaledText = String(scaled).replace('.', SCORE.DECIMAL_SEPARATOR);
  const spent = finishedAt - startedAt;

  return (
    <div className="test-result">
      <h2>{name}</h2>
      {spent >= TEST_TIME.DURATION && <Notice>{t('tests.timeOver')}</Notice>}
      <section className="test-summary" aria-label={t('tests.resultTitle')}>
        <div className="test-points">
          <p>
            <strong>{t('tests.points', { points, max })}</strong> {t('tests.pointsUnit')}
          </p>
          <p>
            <strong>
              {t('tests.points', { points: scaledText, max: scaledMax })}
            </strong>{' '}
            {t('tests.scaled')}
          </p>
          <p className="hint">
            {t('tests.timeSpent', { minutes: Math.ceil(spent / TEST_TIME.MINUTE) })}
          </p>
          <button type="button" className="button" onClick={() => setIsRestarting(true)}>
            {t('tests.restart')}
          </button>
        </div>
        <table>
          <thead>
            <tr>
              <th>{t('tests.section')}</th>
              <th>{t('tests.sectionNumbers')}</th>
              <th>{t('tests.sectionPoints')}</th>
            </tr>
          </thead>
          <tbody>
            {sections.map((section) => (
              <tr key={section.id}>
                <td>
                  {t(`tests.levels.${section.level}`)}. {t(`tests.types.${section.type}`)}
                </td>
                <td>{[...new Set([section.from, section.to])].join('–')}</td>
                <td>{t('tests.points', section)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="hint">{t('tests.openHint')}</p>
      </section>
      <TestSheets
        pages={pages}
        pageIndex={pageIndex}
        onOpenPage={setPageIndex}
        marks={marks}
        renderAfter={({ number }) => (
          <QuestionResult number={number} given={given} answers={answers} />
        )}
      />
      {isRestarting && (
        <Modal
          title={t('tests.restart')}
          submitText={t('tests.start')}
          hasCancel
          onSubmit={onRestart}
          onClose={() => setIsRestarting(false)}
        >
          <p>{t('tests.restartNote')}</p>
        </Modal>
      )}
    </div>
  );
}

function QuestionResult({ number, given, answers }) {
  const { t } = useTranslation();
  const isStatement = findSection(number).type === QUESTION_TYPE.STATEMENTS;
  const keys = isStatement ? getStatementKeys(number) : [String(number)];
  return (
    <ul className="question-result">
      {keys.map((key) => (
        <li key={key} className={`is-${getAnswerStatus(given[key], answers[key])}`}>
          {isStatement && <span>{key.split('.')[1]})</span>}
          <span>{t('tests.yourAnswer', { answer: formatAnswer(t, given[key]) })}</span>
          <strong>{t('tests.correctAnswer', { answer: formatAnswer(t, answers[key]) })}</strong>
        </li>
      ))}
    </ul>
  );
}

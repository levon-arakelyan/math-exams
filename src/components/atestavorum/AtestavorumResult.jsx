import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TEST_TIME } from '../../config/tests.js';
import { getStatus, scoreAtestavorum } from '../../services/atestavorum.js';
import { Modal } from '../Modal.jsx';
import { Notice } from '../Notice.jsx';
import { formatAnswer } from '../tests/formatAnswer.js';
import { AnswerField } from './AnswerField.jsx';
import { Paper } from './Paper.jsx';

/** The points, and the questions with the given and the correct answers. */
export function AtestavorumResult({ name, pages, answers, session, onRestart }) {
  const { t } = useTranslation();
  const [pageIndex, setPageIndex] = useState(0);
  const [isRestarting, setIsRestarting] = useState(false);
  const { startedAt, finishedAt, answers: given } = session;
  const spent = finishedAt - startedAt;
  const score = scoreAtestavorum(given, answers);

  const getState = (number) => {
    const status = getStatus(given[number], answers[number]);
    return { className: `is-${status}`, label: t(`status.${status}`) };
  };

  return (
    <div className="test-result">
      <h2>{name}</h2>
      {spent >= TEST_TIME.DURATION && <Notice>{t('atestavorum.timeOver')}</Notice>}
      <section className="test-summary" aria-label={t('tests.resultTitle')}>
        <div className="test-points">
          <p>
            <strong>{t('atestavorum.points', score)}</strong> {t('atestavorum.percent', score)}
          </p>
          <p className="hint">
            {t('tests.timeSpent', { minutes: Math.ceil(spent / TEST_TIME.MINUTE) })}
          </p>
          <button type="button" className="button" onClick={() => setIsRestarting(true)}>
            {t('tests.restart')}
          </button>
        </div>
      </section>
      <Paper
        pages={pages}
        index={pageIndex}
        getState={getState}
        onOpenPage={setPageIndex}
        renderAnswer={(question) => {
          const answer = given[question.number];
          const correct = answers[question.number];
          return (
            <>
              <AnswerField question={question} answer={answer} correct={correct} />
              <p className={`question-result is-${getStatus(answer, correct)}`}>
                <span>{t('tests.yourAnswer', { answer: formatAnswer(t, answer) })}</span>
                <strong>{t('tests.correctAnswer', { answer: formatAnswer(t, correct) })}</strong>
              </p>
            </>
          );
        }}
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

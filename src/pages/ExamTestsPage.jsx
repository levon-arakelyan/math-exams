import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { AppNote } from '../components/exam-tests/AppNote.jsx';
import { CreateExamTestButton } from '../components/exam-tests/CreateExamTestButton.jsx';
import { ExamTestLink } from '../components/exam-tests/ExamTestLink.jsx';
import { Notice } from '../components/Notice.jsx';
import { RemoveTest } from '../components/tests/RemoveTest.jsx';
import { TestHead } from '../components/tests/TestHead.jsx';
import { TestsFrame } from '../components/tests/TestsFrame.jsx';
import { findExam } from '../config/exams.js';
import { useExamBank } from '../hooks/useExamBank.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { getExamMinutes, getExamQuestionCount } from '../services/exam-tests.js';
import { examTestLists } from '../storage/created-tests.js';

/** The tests of SAT or ACT that were made from the question bank */
export function ExamTestsPage() {
  const exam = findExam(useParams().examId);
  return (
    <LanguageScope language={exam.language}>
      <Tests key={exam.id} exam={exam} />
    </LanguageScope>
  );
}

function Tests({ exam }) {
  const { t } = useTranslation();
  const bank = useExamBank(exam);
  const { tests, error } = bank;
  const title = t('examTests.title', { exam: exam.printTitle });
  return (
    <TestsFrame title={title} language={exam.language}>
      <TestHead title={title} />
      <section className="test-bank">
        <AppNote examId={exam.id} />
        <div className="test-bank-title exam-test-title">
          <h3>{t('examTests.listTitle')}</h3>
          {/* Without tests, the button is below the text that explains them. */}
          {tests?.length > 0 && <CreateExamTestButton bank={bank} />}
        </div>
        {error && <Notice isError>{t('examTests.loadError')}</Notice>}
        {!tests && <Notice>{t('app.loading')}</Notice>}
        {tests?.length === 0 && (
          <div className="test-empty">
            <p>
              {t('examTests.empty', {
                count: getExamQuestionCount(exam.id),
                minutes: getExamMinutes(exam.id),
              })}
            </p>
            <CreateExamTestButton bank={bank} />
          </div>
        )}
        {tests?.length > 0 && (
          <div className="test-years">
            <section className="test-year is-wide is-separate">
              <ul>
                {tests.map((test) => {
                  const name = t('tests.created.name', test);
                  return (
                    <ExamTestLink key={test.id} exam={exam} test={test} name={name}>
                      <RemoveTest
                        name={name}
                        onRemove={() => examTestLists[exam.id].remove(test.id)}
                      />
                    </ExamTestLink>
                  );
                })}
              </ul>
            </section>
          </div>
        )}
      </section>
    </TestsFrame>
  );
}

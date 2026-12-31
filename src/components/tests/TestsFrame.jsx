import { TEST_LANGUAGE } from '../../config/tests.js';
import { ExamHeader } from '../shtemaran/ExamHeader.jsx';

/** The new design around the list of tests, the instructions and the result. `back` is for ExamHeader. */
export function TestsFrame({ title, back, language = TEST_LANGUAGE, children }) {
  return (
    <div className="tests-page" lang={language}>
      <title>{title}</title>
      <ExamHeader back={back} />
      <main className="layout is-test">{children}</main>
    </div>
  );
}

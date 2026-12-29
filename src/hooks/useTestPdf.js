import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatAnswer } from '../components/tests/formatAnswer.js';
import { ANSWERS_PAGE, PDF_EXTENSION, PDF_TYPE, TEST_PDF_OPTION } from '../config/test-pdf.js';
import { BLANK_PDF } from '../config/tests.js';
import { getTestDetails } from '../i18n/getTestName.js';
import { saveFile } from '../services/save-file.js';
import { ANSWER_KEYS } from '../services/test-blank.js';
import { drawAnswersPage, joinTestPdf } from '../services/test-pdf.js';
import { pdfLoader, testLoader } from '../storage/bank.js';

/** `download` saves the original PDF of a test with what is true in `options` (TEST_PDF_OPTION). */
export function useTestPdf(test) {
  const { t } = useTranslation();
  const [isPreparing, setIsPreparing] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const name = getTestDetails(t, test);

  const drawAnswers = async () => {
    const { answers } = await testLoader.load(test.id);
    const changed = test.oldNumbers?.filter(({ printed, blank }) => printed !== blank);
    return drawAnswersPage({
      title: t('tests.pdf.answersTitle', { name }),
      notes: changed
        ? [
            t('tests.pdf.oldNumbers'),
            changed
              .map((numbers) => t('tests.numbering.changed', numbers))
              .join(ANSWERS_PAGE.RANGE_SEPARATOR),
          ]
        : [],
      head: [t('tests.pdf.number'), t('tests.pdf.answer')],
      rows: ANSWER_KEYS.map((key) => [key, formatAnswer(t, answers[key])]),
    });
  };

  const download = async (options) => {
    setIsPreparing(true);
    try {
      const [booklet, blank, answers] = await Promise.all([
        pdfLoader.load(test.pdf),
        options[TEST_PDF_OPTION.BLANK] ? pdfLoader.load(BLANK_PDF) : null,
        options[TEST_PDF_OPTION.ANSWERS] ? drawAnswers() : null,
      ]);
      saveFile(
        `${name}${PDF_EXTENSION}`,
        await joinTestPdf({ booklet, blank, answers }),
        PDF_TYPE,
      );
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    } finally {
      setIsPreparing(false);
    }
  };

  return { name, isPreparing, hasFailed, download, closeError: () => setHasFailed(false) };
}

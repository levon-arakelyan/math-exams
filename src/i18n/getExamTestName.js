/** "SAT Math, test 1". `t` is from useTranslation, and `test` is from the list of created tests. */
export const getExamTestName = (t, exam, { number }) =>
  t('examTests.name', { exam: exam.printTitle, number });

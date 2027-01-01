/** "2026 թ. հունիս", or only the year. `t` is from useTranslation. */
export const getTestDate = (t, { year, month }) =>
  month
    ? t('tests.dateWithMonth', { year, month: t(`tests.months.${month}`) })
    : t('tests.date', { year });

/** "2026 թ. հունիս, թեստ 1", "Փորձնական թեստ 1", or "Թեստ 1" if it was made from the books */
export function getTestDetails(t, test) {
  if (test.isCreated) return t('tests.created.name', test);
  if (test.isMock) return t('tests.mock.name', test);
  return t('tests.details', { date: getTestDate(t, test), variant: test.variant });
}

/** "Մաթեմատիկա, 2026 թ. հունիս, թեստ 1". Tests without a date have the same name as above. */
export const getTestName = (t, test) =>
  test.isCreated || test.isMock
    ? getTestDetails(t, test)
    : t('tests.name', { date: getTestDate(t, test), variant: test.variant });

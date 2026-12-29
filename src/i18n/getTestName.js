/** "2026 թ. հունիս", or only the year. `t` is from useTranslation. */
export const getTestDate = (t, { year, month }) =>
  month
    ? t('tests.dateWithMonth', { year, month: t(`tests.months.${month}`) })
    : t('tests.date', { year });

/** "2026 թ. հունիս, թեստ 1" */
export const getTestDetails = (t, test) =>
  t('tests.details', { date: getTestDate(t, test), variant: test.variant });

/** "Մաթեմատիկա, 2026 թ. հունիս, թեստ 1" */
export const getTestName = (t, test) =>
  t('tests.name', { date: getTestDate(t, test), variant: test.variant });

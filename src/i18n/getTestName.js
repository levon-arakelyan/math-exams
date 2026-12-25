/** "Մաթեմատիկա, 2026 թ. հունիս, թեստ 1". `t` is from useTranslation. */
export const getTestName = (t, { year, month, variant }) => {
  const date = month
    ? t('tests.dateWithMonth', { year, month: t(`tests.months.${month}`) })
    : t('tests.date', { year });
  return t('tests.name', { date, variant });
};

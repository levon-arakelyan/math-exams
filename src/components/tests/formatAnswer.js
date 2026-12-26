import { STATEMENT_ANSWER } from '../../config/tests.js';

const STATEMENT_ANSWERS = Object.values(STATEMENT_ANSWER);

/**
 * "Ճիշտ է" for a statement, otherwise the answer itself. A list of accepted answers becomes
 * "1 կամ 2". `t` is from useTranslation.
 */
export function formatAnswer(t, answer) {
  if (answer === undefined) return t('tests.noAnswer');
  if (Array.isArray(answer)) {
    return answer.map((one) => formatAnswer(t, one)).join(` ${t('tests.or')} `);
  }
  return STATEMENT_ANSWERS.includes(answer) ? t(`tests.answers.${answer}`) : answer;
}

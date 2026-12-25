import { STATEMENT_ANSWER } from '../../config/tests.js';

const STATEMENT_ANSWERS = Object.values(STATEMENT_ANSWER);

/** "Ճիշտ է" for a statement, otherwise the answer itself. `t` is from useTranslation. */
export function formatAnswer(t, answer) {
  if (answer === undefined) return t('tests.noAnswer');
  return STATEMENT_ANSWERS.includes(answer) ? t(`tests.answers.${answer}`) : answer;
}

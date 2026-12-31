import { DATE_LOCALE } from '../../config/students.js';

const FORMAT = new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: 'medium', timeStyle: 'short' });

/** A number of milliseconds as 31.12.2026, 16:29 */
export const formatMoment = (time) => FORMAT.format(time);

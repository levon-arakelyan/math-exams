import { SCORE } from '../../config/tests.js';

/** Points on the scale of the universities: "13,5" */
export const formatScaled = (scaled) => String(scaled).replace('.', SCORE.DECIMAL_SEPARATOR);

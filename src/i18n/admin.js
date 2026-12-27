import { LANGUAGE } from '../config/constants.js';
import i18n from './index.js';
import adminEn from './locales/en/admin.json';

/** Loaded only with the admin page, which is only in English. */
export const ADMIN_NAMESPACE = 'admin';
i18n.addResourceBundle(LANGUAGE.ENGLISH, ADMIN_NAMESPACE, adminEn);

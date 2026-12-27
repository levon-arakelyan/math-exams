import { ADMIN } from '../config/admin.js';
import i18n from './index.js';
import texts from './locales/hy/admin.json';

/** Loaded only with the admin page, which is only in ADMIN.LANGUAGE. */
export const ADMIN_NAMESPACE = 'admin';
i18n.addResourceBundle(ADMIN.LANGUAGE, ADMIN_NAMESPACE, texts);

import { IS_DOWNLOAD_ON } from '../config/constants.js';
import { getAccount } from './vault.js';

/** Whether this person sees the library and the buttons for downloading PDFs: only teachers do. */
export const canDownload = () => IS_DOWNLOAD_ON && Boolean(getAccount()?.isTeacher);

import {
  faAngleDown,
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faBars,
  faDownload,
  faEllipsis,
  faSort,
  faSortDown,
  faSortUp,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { SORT_DIRECTION } from './constants.js';

export const ICONS = {
  MENU: faBars,
  FIRST: faAnglesLeft,
  PREVIOUS: faAngleLeft,
  NEXT: faAngleRight,
  LAST: faAnglesRight,
  MORE: faEllipsis,
  REMOVE: faXmark,
  OPEN: faAngleDown,
  DOWNLOAD: faDownload,
  UNSORTED: faSort,
  SORTED: {
    [SORT_DIRECTION.ASCENDING]: faSortUp,
    [SORT_DIRECTION.DESCENDING]: faSortDown,
  },
};

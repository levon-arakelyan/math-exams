import {
  faAngleDown,
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faBars,
  faCalculator,
  faDivide,
  faDownload,
  faEllipsis,
  faEquals,
  faGrip,
  faMinus,
  faPercent,
  faPlus,
  faSort,
  faSortDown,
  faSortUp,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { KEY } from './calculator.js';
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
  CALCULATOR: faCalculator,
  DRAG: faGrip,
  /** On the keys of the calculator. Its screen shows the last one until another key is pressed. */
  SIGNS: {
    [KEY.DIVIDE]: faDivide,
    [KEY.MULTIPLY]: faXmark,
    [KEY.SUBTRACT]: faMinus,
    [KEY.ADD]: faPlus,
    [KEY.PERCENT]: faPercent,
    [KEY.EQUALS]: faEquals,
  },
  UNSORTED: faSort,
  SORTED: {
    [SORT_DIRECTION.ASCENDING]: faSortUp,
    [SORT_DIRECTION.DESCENDING]: faSortDown,
  },
};

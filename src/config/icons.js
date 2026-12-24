import {
  faAngleLeft,
  faAngleRight,
  faAnglesLeft,
  faAnglesRight,
  faSort,
  faSortDown,
  faSortUp,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { SORT_DIRECTION } from './constants.js';

export const ICONS = {
  FIRST: faAnglesLeft,
  PREVIOUS: faAngleLeft,
  NEXT: faAngleRight,
  LAST: faAnglesRight,
  REMOVE: faXmark,
  UNSORTED: faSort,
  SORTED: {
    [SORT_DIRECTION.ASCENDING]: faSortUp,
    [SORT_DIRECTION.DESCENDING]: faSortDown,
  },
};

import { findAnyExam } from '../../config/all-exams.js';

export const getExamNames = (ids) => ids.map((id) => findAnyExam(id).name).join(', ');

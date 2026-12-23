/**
 * Addresses of the pages: #sat, #act, #topics, #topics/circles, and #sat/circles, which opens
 * an exam with only the questions about this topic.
 */
export const TOPICS_PAGE = 'topics';
const PART_SEPARATOR = '/';

export function parseRoute(hash) {
  const [page, detail = ''] = hash.replace(/^#/, '').split(PART_SEPARATOR);
  return { page, detail };
}

export const pageAddress = (page) => `#${page}`;
export const topicAddress = (topicId) => `#${TOPICS_PAGE}${PART_SEPARATOR}${topicId}`;
export const practiceAddress = (examId, topicId) => `#${examId}${PART_SEPARATOR}${topicId}`;

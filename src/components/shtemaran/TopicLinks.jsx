import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath, Link } from 'react-router';
import { findAnyExam, SECTION } from '../../config/all-exams.js';
import { ICONS } from '../../config/icons.js';
import { ROUTES } from '../../config/routes.js';
import { findExamTopic } from '../../services/topic-list.js';
import { getTopicName } from '../../services/topic-structure.js';

/**
 * The topics of a question, whose lessons open next to it. They are links, because the text of a
 * button can't continue in the next line of the paragraph. In a new tab, they open the lesson page.
 */
export function TopicLinks({ exam, question, onOpen }) {
  const { t, i18n } = useTranslation();
  const { groups } = findAnyExam(exam.id);
  const topics = (question.topics ?? []).filter((id) => findExamTopic({ groups }, id));
  if (topics.length === 0) return null;
  const open = (event, id) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    onOpen(id);
  };
  return (
    <p className="topic-links">
      {t('shtemaran.topics')}
      {topics.map((id) => (
        <Fragment key={id}>
          {' '}
          <Link
            to={generatePath(ROUTES.LESSON, { examId: exam.id, topicId: id })}
            onClick={(event) => open(event, id)}
          >
            <FontAwesomeIcon icon={ICONS.SECTIONS[SECTION.TOPICS]} />
            {/* A word joiner keeps the icon in the line of the first word. */}
            &#8288;{getTopicName(id, i18n.language)}
          </Link>
        </Fragment>
      ))}
    </p>
  );
}

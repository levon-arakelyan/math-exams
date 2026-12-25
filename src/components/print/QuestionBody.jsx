import { useTranslation } from 'react-i18next';
import { isTyped } from '../../services/filters.js';
import { Markup } from '../Markup.jsx';

/** A question and its options, or a line to write the answer on. `children` go below them. */
export function QuestionBody({ question, optionsClass, optionsRef, children }) {
  const { t } = useTranslation();
  return (
    <div className="sheet-body">
      <Markup source={question.question} figures={question.figures} />
      {isTyped(question) ? (
        <p className="sheet-blank">
          {t('print.answerBlank')}
          <span className="sheet-line" />
        </p>
      ) : (
        <div ref={optionsRef} className={`sheet-options ${optionsClass}`}>
          {question.options.map(({ letter, content }, i) => (
            <div key={letter ?? content} className="sheet-option">
              {/* Options without a letter, such as true and false, are numbered like the others. */}
              <span className="sheet-letter">{letter ?? i + 1}</span>
              <Markup source={content} figures={question.figures} />
            </div>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

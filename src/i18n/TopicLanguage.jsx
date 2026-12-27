import { LanguageScope } from './LanguageScope.jsx';

/** The topics of an exam are in the chosen language if there is a choice, else in that of the exam. */
export const TopicLanguage = ({ exam, children }) =>
  exam.hasLanguageChoice ? (
    children
  ) : (
    <LanguageScope language={exam.language}>{children}</LanguageScope>
  );

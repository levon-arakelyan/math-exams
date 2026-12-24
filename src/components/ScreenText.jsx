/** A text with a shorter version for phones. Only one of them is shown. */
export const ScreenText = ({ text, shortText }) => (
  <>
    <span className="long-text">{text}</span>
    <span className="short-text">{shortText}</span>
  </>
);

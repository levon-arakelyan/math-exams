import katex from 'katex';
import { memo } from 'react';

/** The numbers of a fraction are as large as the others. Without it, they are smaller within a text. */
const FULL_SIZE = '\\displaystyle ';

/** `tex` is LaTeX. KaTeX returns safe HTML. */
export const Formula = memo(function Formula({ tex }) {
  const html = katex.renderToString(FULL_SIZE + tex, { throwOnError: false });
  return <span className="formula" dangerouslySetInnerHTML={{ __html: html }} />;
});

/** Several formulas with a text between them. */
export const FormulaList = ({ formulas, separator }) =>
  formulas.map((tex, i) => (
    <span key={tex}>
      {i > 0 && separator}
      <Formula tex={tex} />
    </span>
  ));

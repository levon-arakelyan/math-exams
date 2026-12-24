import katex from 'katex';
import { memo } from 'react';

/** `tex` is LaTeX. KaTeX returns safe HTML. */
export const Formula = memo(function Formula({ tex }) {
  const html = katex.renderToString(tex, { throwOnError: false });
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

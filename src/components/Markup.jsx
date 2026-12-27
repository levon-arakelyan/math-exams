import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaded } from '../hooks/useLoaded.js';
import { BLOCK, PART, parseMarkup } from '../services/markup.js';
import { pictureLoader } from '../storage/bank.js';
import { Formula } from './Formula.jsx';

/** A text of a question or a lesson. `figures` holds its pictures by name. */
export const Markup = memo(function Markup({ source, figures }) {
  return (
    <div className="content">
      {parseMarkup(source).map((block, i) =>
        block.type === BLOCK.TABLE ? (
          <Table key={i} rows={block.rows} figures={figures} />
        ) : (
          <p key={i}>
            <Parts parts={block.parts} figures={figures} />
          </p>
        ),
      )}
    </div>
  );
});

/** A short text without paragraphs, such as a title. */
export const InlineMarkup = ({ source }) =>
  parseMarkup(source).map(({ parts }, i) => <Parts key={i} parts={parts} />);

function Table({ rows: [head, ...body], figures }) {
  const renderCells = (Cell, cells) =>
    cells.map(({ parts, span }, i) => (
      <Cell key={i} colSpan={span}>
        <Parts parts={parts} figures={figures} />
      </Cell>
    ));
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>{renderCells('th', head)}</tr>
        </thead>
        <tbody>
          {body.map((cells, i) => (
            <tr key={i}>{renderCells('td', cells)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const Parts = ({ parts, figures }) =>
  parts.map(({ type, value }, i) => {
    if (type === PART.FORMULA) return <Formula key={i} tex={value} />;
    if (type === PART.UNDERLINE) return <u key={i}>{value}</u>;
    if (type === PART.PICTURE) return figures[value] && <Picture key={i} {...figures[value]} />;
    return value;
  });

/** Appears as soon as it is loaded. Its place is kept free until then. */
function Picture({ src, width, height, alt }) {
  const { t } = useTranslation();
  const { data: url } = useLoaded(pictureLoader, src);
  return (
    <img className="picture" src={url} width={width} height={height} alt={alt ?? t('practice.pictureAlt')} />
  );
}

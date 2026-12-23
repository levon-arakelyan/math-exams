import { OPTION_LETTERS, PART_NAMES } from '../config/constants.js';
import { prepareGlyphMatcher } from './glyph-matcher.js';
import { groupIntoLines } from './layout.js';
import { analyzePage } from './page-analyzer.js';
import { findQuestionId, parseQuestion } from './parser.js';
import { openPdf, readPage } from './reader.js';

/**
 * Turns a PDF file into draft questions for review.
 * Pages without a Question ID continue the question before them.
 */
export async function extractQuestions(file, { onProgress, signal }) {
  await prepareGlyphMatcher();
  const task = openPdf(new Uint8Array(await file.arrayBuffer()));
  const drafts = [];
  const failedPages = [];
  let current = null;

  const finishCurrent = async () => {
    if (!current) return;
    const { id, firstPage, pages } = current;
    current = null;
    const draft = await buildDraft(id, pages);
    if (draft) drafts.push(draft);
    else failedPages.push(firstPage);
  };

  try {
    const pdf = await task.promise;
    for (let number = 1; number <= pdf.numPages; number += 1) {
      signal.throwIfAborted();
      onProgress(number, pdf.numPages);
      const page = await readPage(await pdf.getPage(number));
      const id = findQuestionId(groupIntoLines(page.words));
      if (id) {
        await finishCurrent();
        current = { id, firstPage: number, pages: [page] };
      } else if (current && page.words.length + page.shapes.length > 0) {
        current.pages.push(page);
      } else if (!current) failedPages.push(number);
    }
    await finishCurrent();
    signal.throwIfAborted();
  } finally {
    await task.destroy();
  }
  return { drafts, failedPages };
}

async function buildDraft(id, pages) {
  const crops = [];
  const lines = [];
  const blocks = [];
  let offset = 0;
  for (const [index, page] of pages.entries()) {
    const addPart = (type, box, source) => {
      const name = `${type}-${crops.filter((crop) => crop.type === type).length + 1}`;
      crops.push({ type, name, box, source, page });
      return name;
    };
    const result = await analyzePage(page, addPart);
    const place = (item) => ({
      ...item,
      page: index,
      y: item.y + offset,
      top: item.top + offset,
      bottom: item.bottom + offset,
    });
    lines.push(...result.lines.map(place));
    blocks.push(...result.blocks.map(place));
    offset += page.height;
  }

  const parsed = parseQuestion(lines, blocks);
  if (!parsed) return null;

  const contents = [parsed.question, parsed.explanation, ...parsed.options.map(({ content }) => content)];
  const formulas = {};
  const figures = {};
  for (const { type, name, box, source, page } of crops) {
    if (!contents.some((content) => content.includes(name))) continue;
    (type === PART_NAMES.FORMULA ? formulas : figures)[name] = await page.crop(box, source);
  }

  const { hasOptions, options, skill, difficulty, correctAnswer, question, explanation } = parsed;
  const problems = {
    skill: !skill,
    difficulty: !difficulty,
    correctAnswer: !correctAnswer,
    answerInferred: parsed.isAnswerInferred,
    options: hasOptions && options.length !== OPTION_LETTERS.length,
    question: !question,
    explanation: !explanation,
  };
  return {
    id,
    ...parsed,
    formulas,
    figures,
    warnings: Object.keys(problems).filter((key) => problems[key]),
  };
}

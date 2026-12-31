/** Questions as pages for Paper, one on each, with the numbers that they have in their module */
export const toPages = (questions) =>
  questions.map((question, i) => ({
    id: question.id,
    questions: [{ ...question, number: i + 1 }],
  }));

# Math question bank

Practice SAT, ACT, and Միասնական (Armenian university entrance exam) math questions.
Plain HTML, CSS, and JavaScript: no backend or database. Questions are encrypted with a password.

## Run it

The page asks for a password once and remembers it in the browser.

Browsers don't run JavaScript modules from a double-clicked file, so use a local server:

- **VS Code:** install the Live Server extension, then right-click `index.html` > *Open with Live Server*.
- **Or in a terminal:** `npx http-server -c-1`, then open `http://localhost:8080`.

It works in any modern browser.

## Print questions

Filter the questions, click **Download PDF**, and choose *Save as PDF* or a printer. The answers are
on the last pages, starting on a new page, so you can leave them out for students.
Paper size and look are set in `css/print.css`.

## Add questions

Questions are in `data/sat/`, `data/act/`, and `data/miasnakan/`. These files are readable, so git ignores them.
The site shows the encrypted copies in `encrypted/`, and only those go to GitHub. After every change, run

```
node tools/vault.mjs encrypt
```

It asks for the password and encrypts what changed. Then commit `encrypted/`. The other commands:

- `node tools/vault.mjs decrypt` restores missing files of `data/`, for example on a new computer.
- `node tools/vault.mjs new-password` makes a new password and encrypts everything with it.

The password is not saved in the project. If you lose it, `encrypted/` can't be read, but as long as you
have `data/`, you can make a new one. The page needs https or `localhost` to unlock the questions.

The PDF upload window is currently not connected to the page. Its code is still in
`js/ui/upload-dialog.js`, `js/ui/review-item.js`, `js/pdf/`, and `css/upload.css`.

## Exercises

In Միասնական, questions come in exercises that share a condition, and all questions of an exercise are shown
together. The `exercises` list of its `questions.json` holds the conditions, and the `exercise` of a question is
the ID of its exercise. `MIA-1-1-07-3` is chapter 1, section 1, exercise 7, question 3 of the
first book, and `MIA2-1-1-07-3` is the same place in the second one.
The sections are its skills, in `js/config/taxonomy.js`; it has no domains. The chapter sets the difficulty: 1 is easy, 2 is medium,
3 is hard. In other exams, questions without an `exercise` are shown one at a time.

In chapter 3, each question is a statement with the options `Ճիշտ է` and `Սխալ է`. These have no `letter`, and
`correctAnswer` is the text of the right one.

## Edit the lessons

The Topics page is in Armenian and English. The lessons are in `data/topics/topics.hy.json` (Armenian) and
`data/topics/topics.json` (English). Text uses the same markup as questions, and drawings are SVG files in
`data/topics/images/`. A drawing with words, decimals, or points has an Armenian copy, such as `parts.hy.svg`.

To add a lesson, write it in both files under the same ID, and add the topic with this ID, both names, and both
summaries to `js/config/topics.js`. When you change a lesson, change it in both files. Then encrypt, as for
questions. Armenian lessons are written like the Միասնական books: tg, ctg, and arctg, a decimal comma (0,5), and
points as (2; 3). The buttons and titles of the page are in `js/config/strings.js`.

The `topics` list of a question holds the IDs of its topics: the main one first, and a second one only if the
question needs it as much. Questions without this list belong to the topics that name their skill in `topics.js`.
Add it when a skill covers several topics. The numbers and the practice links of the Topics page use this.

## Where things are

| Path | Contents |
|---|---|
| `data/<exam>/questions.json` | All questions of an exam |
| `data/sat/images/` | Graphs and other pictures, one folder per question |
| `data/sat/formulas.json` | LaTeX typed for picture formulas, reused in later uploads |
| `data/topics/` | Lessons and their drawings |
| `encrypted/` | Encrypted copy of `data/`, the only one the site reads |
| `tools/vault.mjs` | Encrypts and restores questions, changes the password |
| `js/config/` | Domains, skills, interface text, and all settings |
| `js/pdf/` | Reads PDFs and converts formulas to LaTeX |
| `js/services/` | Filtering, answer checking, question markup |
| `js/storage/` | Saving questions and your answers |
| `js/ui/` | Interface |
| `css/tokens.css` | Colors, sizes, and spacing |
| `vendor/` | PDF.js and KaTeX |

Your answers are stored in the browser, not in `data/`.

## Edit a question by hand

Question text in `questions.json` uses this markup:

| Write | To get |
|---|---|
| `$x^2$` | A formula in LaTeX |
| `__word__` | Underlined text |
| `![figure-1]` | A picture listed in the question's `figures` |
| `\| a \| b \|` | A table row; the first row is the header |
| Blank line | A new paragraph |
| `\$`, `\_` | A literal `$` or `_` (in JSON, write `\\$`) |

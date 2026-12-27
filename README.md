# Math question bank

Practice SAT, ACT, and Միասնական (Armenian university entrance exam) math questions.
React and Vite: no backend or database. Questions are encrypted with a password.

## Run it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm run dev
```

Open the address it shows. The page asks for a password once and remembers it in the browser.

## Publish it

Every push to `main` builds the site and publishes it on GitHub Pages (`.github/workflows/deploy.yml`).
This needs one setting in the repository: *Settings > Pages > Source > GitHub Actions*.

`npm run build` makes the same site in `dist/`, and `npm run preview` opens it.

## Print questions

Filter the questions, click **Download PDF**, and choose *Save as PDF* or a printer. The answers are
on the last pages, starting on a new page, so you can leave them out for students.
Paper size and look are set in `src/styles/print.css`.

## Add questions

Questions are in `data/sat/`, `data/act/`, and `data/miasnakan/`. These files are readable, so git ignores them.
The site shows the encrypted copies in `public/encrypted/`, and only those go to GitHub. After every change, run

```
npm run encrypt
```

It asks for the password and encrypts what changed. Then commit `public/encrypted/`. The other commands:

- `npm run decrypt` restores missing files of `data/`, for example on a new computer.
- `npm run new-password` makes a new password and encrypts everything with it.

The password is not saved in the project. If you lose it, `public/encrypted/` can't be read, but as long as you
have `data/`, you can make a new one. The page needs https or `localhost` to unlock the questions.

## Exercises

In Միասնական, questions come in exercises that share a condition, and all questions of an exercise are shown
together. The `exercises` list of its `questions.json` holds the conditions, and the `exercise` of a question is
the ID of its exercise. `SHT-1-1-1-7-3` is book 1, chapter 1, section 1, exercise 7, question 3, and
`SHT-2-1-1-7-3` is the same place in book 2. The filters Շտեմարան, Գլուխ,
Բաժին, and Խնդիր find an exercise by these places.
The sections are its skills, in `src/config/taxonomy.js`; it has no domains. The chapter sets the difficulty: 1 is easy, 2 is medium,
3 is hard. The site doesn't show it for this exam. In other exams, questions without an `exercise` are shown one at a time.

In chapter 3, each question is a statement with the options `Ճիշտ է` and `Սխալ է`. These have no `letter`, and
`correctAnswer` is the text of the right one.

## Edit the lessons

The topics of each exam are in Armenian and English. The lessons are in `data/topics/topics.hy.json` (Armenian) and
`data/topics/topics.json` (English). Text uses the same markup as questions, and drawings are SVG files in
`data/topics/images/`. A drawing with words, decimals, or points has an Armenian copy, such as `parts.hy.svg`.

Each exam has its own topics, and one lesson can be in several exams. A rule, an example, or a mistake with an
`exams` list, such as `["miasnakan", "atestavorum"]`, is shown only for these exams. Without the list, it is shown
for every exam of the topic. Keep these lists the same in both files.

To add a lesson, write it in both files under the same ID. Add this ID to `src/config/topics.js`, and to the lists
of its exams in `src/config/exam-topics.js`. Its name and summary go to `topics.json` in both folders of
`src/i18n/locales/`, like the names of new categories. When you change a lesson, change it in both files. Then encrypt, as for
questions. Armenian lessons are written like the Միասնական books: tg, ctg, and arctg, a decimal comma (0,5), and
points as (2; 3). The buttons and titles of all pages are in
`common.json` in the same two folders. A text missing in Armenian is shown in English.

The `topics` list of a question holds the IDs of its topics: the main one first, and a second one only if the
question needs it as much. Questions without this list belong to the topics that name their skill in `topics.js`.
Add it when a skill covers several topics. The numbers and the practice links of the Topics page use this.
The questions in `data/atestavorum/` have these lists too.

## Where things are

| Path | Contents |
|---|---|
| `data/<exam>/questions.json` | All questions of an exam |
| `data/sat/images/` | Graphs and other pictures, one folder per question |
| `data/topics/` | Lessons and their drawings |
| `public/encrypted/` | Encrypted copy of `data/`, the only one the site reads |
| `tools/vault.mjs` | Encrypts and restores questions, changes the password |
| `src/pages/` | One component for each page |
| `src/components/` | Parts of the pages |
| `src/hooks/` | Your answers, loading, printing, and what pages remember |
| `src/services/` | Filtering, sorting, answer checking, question markup |
| `src/storage/` | Reading encrypted files and saving your answers |
| `src/config/` | Domains, skills, topics, addresses, icons, and all settings; what each exam has is in `all-exams.js` |
| `src/i18n/` | Interface texts in English and Armenian |
| `src/styles/` | CSS; colors, sizes, and spacing are in `tokens.css` |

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

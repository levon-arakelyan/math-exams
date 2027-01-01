# Math question bank

Practice SAT, ACT, and Միասնական (Armenian university entrance exam) math questions.
React and Vite. Questions are encrypted with a password. A small server keeps the answers of the students.

## Run it

Needs [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm run dev
```

Open the address it shows. The page asks for a password once and remembers it in the browser.

## Passwords of students

Each student gets a password of their own. It opens everything, like the password of the site, which stays yours.

```
npm run add-student "Anna Petrosyan"
npm run add-teacher "Karen Sargsyan"
npm run remove-student "Anna Petrosyan"
npm run list-students
```

Adding asks for the password of the site and shows the new password. `npm run update-students` makes the file of the
site again from the list, if needed. After adding or removing, commit and push
`public/encrypted/students.json`: the site changes a few minutes later. A removed password stops working when the student
next opens or reloads the site. PDFs they downloaded stay with them, and a skilled person could keep the key itself. Only
`npm run new-password` changes that key.

The names and passwords are in `.students.json`, only on this computer. Keep a copy of it in a safe place: without it
students can't be added or removed.

## Answers on all devices

Answers are saved in the browser, and then on the server in `server/`, so that a person has them on every device. It is
a Cloudflare Worker with a D1 database. It reads who can log in from the public `students.json`, and it has neither
names nor passwords. The answers of a removed student are kept for 90 days: until then, adding the same name again brings
them back. To turn it off, set `ADDRESS` in `src/config/sync.js` to `null`.

People with a password from `npm run add-teacher`, and the owner, have the page `/students` in the menu: the results of
all students, with their weakest topics, mistakes and tests. The percent is that of the first answers.

Everyone who is logged in can write a message with the button at the bottom right. Teachers and the owner read them on
`/messages`. Its settings are in `src/config/feedback.js`.

After changes in `server/`, publish it (and run `schema.sql` as below, if it changed):

```
cd server
npm install
npx wrangler login
npm run deploy
```

The first time, make the database before that with `npx wrangler d1 create math-exams-sync`, write its ID into
`wrangler.jsonc`, and run `npx wrangler d1 execute math-exams-sync --remote --file schema.sql`.

## Publish it

Every push to `main` builds the site and publishes it on GitHub Pages (`.github/workflows/deploy.yml`), at
https://study.matexams.com. The address is set in Settings → Pages of the repository and in the DNS of matexams.com (a
CNAME record `study` to `levon-arakelyan.github.io`). The server (`server/wrangler.jsonc`) and the CORS policy of the
bucket with the books must allow it.
This needs one setting in the repository: *Settings > Pages > Source > GitHub Actions*.

`npm run build` makes the same site in `dist/`, and `npm run preview` opens it.

## Print questions

Only teachers and the owner see the buttons for downloading and the library. This hides them, but it is not a lock:
all passwords open the same key (see `src/storage/access.js`). To turn downloading off for everyone, set `IS_DOWNLOAD_ON`
in `src/config/constants.js` to `false`.

Filter the questions, click **Download PDF**, and choose *Save as PDF* or a printer. The answers are
on the last pages, starting on a new page, so you can leave them out for students. For Կամավոր ատեստավորում, choose in
the window if the PDF has the open topic, its whole category or all topics.
Paper size and look are set in `src/styles/print.css`.

## Add questions

Each exam has a folder in `data/`, such as `data/miasnakan/`, with its question bank in `questions/` and its real tests
in `tests/`. These files are readable, so git ignores them.
The site shows the encrypted copies in `public/encrypted/`, and only those go to GitHub. After every change, run

```
npm run encrypt
```

It asks for the password and encrypts what changed. Then commit `public/encrypted/`. The other commands:

- `npm run decrypt` brings `data/` up to date: it restores missing files, for example on a new computer, and brings in
  what admins published.
- `npm run new-password` makes a new password and encrypts everything with it. The passwords of students stay the same. After it, encrypt and upload the books of
  the library again.
- `npm run encrypt-library` encrypts the PDFs of the books (`src/config/library.js`) into `library-encrypted/`. Upload the
  files of this folder to Cloudflare R2: the Shtemarans to `shtemaran/`, and the school books to `school-books/`. They don't go to GitHub, and the originals must not be uploaded.

The password is not saved in the project. If you lose it, `public/encrypted/` can't be read, but as long as you
have `data/`, you can make a new one. The page needs https or `localhost` to unlock the questions.

## Exercises

In Միասնական, questions come in exercises that share a condition, and all questions of an exercise are shown
together. The `exercises` list of its `questions.json` holds the conditions, and the `exercise` of a question is
the ID of its exercise. `SHT-1-1-1-7-3` is book 1, chapter 1, section 1, exercise 7, question 3, and
`SHT-2-1-1-7-3` is the same place in book 2. Books 3, 4, and 5 are the books of 2014, from «Հին շտեմարան 1» to
«Հին շտեմարան 3». Many of their questions are also in the other books, and tests made at random never have
the same question twice. The list on the left of the page has the chapters and sections of the chosen book, and with «Բոլորը» those of all books
joined by their names, where each question is only once (`src/services/merged-books.js`). The row above an exercise has the numbers of its section. This page is
`src/pages/ShtemaranPage.jsx`, and `ExamPage.jsx` is that of the other exams. They share their frame, `BankFrame.jsx`, and
`src/styles/shtemaran.css`. The pages with real tests also have `src/styles/tests-page.css`.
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

To add a lesson, write it
in both files under the same ID. Its name and summary, the names of the categories, and the topics of each exam in their
order are in `data/topics/structure.json`. When you change a lesson, change it in both files. Then encrypt, as for
questions. Armenian lessons are written like the Միասնական books: tg, ctg, and arctg, a decimal comma (0,5), and
points as (2; 3). The buttons and titles of all pages are in
`common.json` in both folders of `src/i18n/locales/`. A text missing in Armenian is shown in English.

The `topics` list of a question holds the IDs of its topics: the main one first, and a second one only if the
question needs it as much. Questions without this list belong to the topics that name their skill in `structure.json`.
Add it when a skill covers several topics. The numbers and the practice links of the Topics page use this.
The questions in `data/atestavorum/tests/` have these lists too, but the site doesn't use them now.

## Կամավոր ատեստավորում

This exam is hidden for now. To bring it back, set `IS_ATESTAVORUM_ON` in `src/config/atestavorum.js` to `true`.

Its question bank, `data/atestavorum/questions/questions.json`, is only by topic: ten questions for each one, chosen from
school textbooks. The questions of the real tests are never in it. Each question has one topic and a `source`: the
`book`, whose name is in `atestavorum.books` of `common.json`, and the number of the `exercise` in it. Topics without
questions are not in the list on the left of the page. A question with an empty `options` list is answered by typing. Write
decimals of its `correctAnswer` with a point (`0.5`); the site shows `0,5` and accepts both.

The tests on the tab «Փորձնական» are made from this bank, and their addresses hold the numbers of their questions. After
adding a topic, also add it at the end of `PAPER_CODE.TOPICS` in `src/config/atestavorum-created.js`. Never change the
order there or the ID of a question: shared links would open other questions.

## Tests of SAT and ACT

They are made from the question bank, automatically or from chosen questions, with the structure of the official tests: two
modules of 22 questions in SAT, where the second one can depend on the first, and 45 questions in ACT. The numbers of
questions, the minutes, the shares of the domains and the address of Bluebook are in `src/config/exam-tests.js`. The
address of a test holds the IDs of its questions, so never change the ID of a question. A question whose ID has none
of the `idFormats` there can't be in a test: add its format at the end of the list.

## The library

`/library`, in the menu of the exams, has the books to download, only for teachers and the owner. They are in Cloudflare R2, because they are too big for
GitHub. The list of books and the address of the bucket are in `src/config/library.js`. The site downloads the encrypted
file, decrypts it, and saves it as a PDF. The CORS policy of the bucket must allow the address of the site. To add a
book, add it to the list, run `npm run encrypt-library`, and upload the new file.

## The admin page

The page is turned off for now: `src/router.jsx` has no address for it. Its code is still in the project, and this is
how it works when it is on.

Admins open `/admin` on the site. The page is in Armenian (`src/i18n/locales/hy/admin.json`), and topics of SAT and ACT
are edited in English and Armenian. There they add, change, move, and delete topics, subtopics, and lessons, and choose the
subtopics of questions. **Publish** saves everything as one commit on GitHub, and the site updates a few minutes later.

Pictures of lessons can be drawn there, on the same board as the blackboard, with exact points, graphs, shaded areas and
dashed lines. What is inside the red frame becomes an SVG file. The drawing itself is in its `<metadata>`, and `isDrawn`
in the lesson marks it, so it can be changed later. Uploaded pictures can only be replaced.

Each admin needs the password of the site and a GitHub key. The owner of the repository makes the keys on GitHub:
**Settings > Developer settings > Personal access tokens > Fine-grained tokens**. Choose only this repository, and under
**Repository permissions** give **Contents: Read and write**, nothing else. Make a separate key for each admin, so you
can cancel one without the others. A key can change every file of the repository, including the code of the site, so
give it only to people you trust. Commits made with it are shown under the name of the owner.

Before working in `data/`, run `git pull` and then `npm run decrypt`, which brings in what admins published. `npm run
encrypt` never overwrites their work: if a file was changed in both places, it stops and names the file.
`.vault-state.json` remembers how the files were the last time, and it stays on this computer.

## Where things are

| Path | Contents |
|---|---|
| `data/<exam>/questions/questions.json` | The question bank of an exam |
| `data/<exam>/questions/images/` | Graphs and other pictures, one folder per question |
| `data/<exam>/tests/` | Real tests, one file per test, and their pictures |
| `data/miasnakan/tests/mock-<number>.json` | Practice tests with new questions. How many there are is in `MOCK` in `src/config/tests.js`. |
| `data/miasnakan/tests/original-pdf/` | The booklets and the answer blank that teachers download. The PDFs with the answers of whole exams are never published. |
| `data/topics/` | Topics of each exam, lessons, and their drawings |
| `public/encrypted/` | Encrypted copy of `data/`, the only one the site reads |
| `tools/vault.mjs` | Encrypts and restores questions, changes the password |
| `server/` | The server that keeps the answers for all devices |
| `tools/students.mjs` | Adds, removes and lists the passwords of students |
| `tools/library.mjs` | Encrypts the books of the library for Cloudflare R2 |
| `src/pages/` | One component for each page |
| `src/components/` | Parts of the pages |
| `src/hooks/` | Your answers, loading, printing, and what pages remember |
| `src/services/` | Filtering, sorting, answer checking, question markup |
| `src/storage/` | Reading encrypted files, saving your answers, and the unpublished work of an admin |
| `src/config/` | Domains, skills, addresses, icons, and all settings; what each exam has is in `all-exams.js` |
| `src/i18n/` | Interface texts in English and Armenian |
| `src/styles/` | CSS; colors, sizes, and spacing are in `tokens.css` |

Your answers are stored in the browser and on the server, not in `data/`.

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

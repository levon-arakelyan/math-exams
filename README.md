# Math question bank

Practice SAT and ACT math questions.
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

Questions are in `data/sat/` and `data/act/`. These files are readable, so git ignores them.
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

## Where things are

| Path | Contents |
|---|---|
| `data/<exam>/questions.json` | All questions of an exam |
| `data/sat/images/` | Graphs and other pictures, one folder per question |
| `data/sat/formulas.json` | LaTeX typed for picture formulas, reused in later uploads |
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

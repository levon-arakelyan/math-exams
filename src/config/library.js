/** The books that users can download. Their files are too big for GitHub, so they are kept in Cloudflare R2. */
export const LIBRARY = {
  /** The public address of the bucket in R2 */
  ADDRESS: 'https://pub-86479d920c3b4abd89288edda63175b2.r2.dev',
  /** The encrypted copies to upload to R2. Only on this computer, not in git. */
  ENCRYPTED_DIR: 'library-encrypted',
};

/**
 * The groups of the page, in its order. `folder` is where the group is in R2, and `dir` where its
 * originals are on this computer. In R2 a book has the name of its `file` with VAULT.EXTENSION.
 * `megabytes` is the size of the original. A book has one of the two names from common.json: `book`
 * is a key of `books`, and `schoolBook` a key of `atestavorum.books`.
 */
export const LIBRARY_GROUPS = [
  {
    id: 'shtemarans',
    folder: 'shtemaran',
    dir: 'questions-pdf/miasnakan/shtemaran',
    books: [
      { file: 'new-1.pdf', book: '1', megabytes: 2 },
      { file: 'new-2.pdf', book: '2', megabytes: 2 },
      { file: 'old-1.pdf', book: '3', megabytes: 5 },
      { file: 'old-2.pdf', book: '4', megabytes: 5 },
      { file: 'old-3.pdf', book: '5', megabytes: 5 },
    ],
  },
  {
    id: 'schoolBooks',
    folder: 'school-books',
    dir: 'questions-pdf/atestavorum/books',
    books: [
      { file: 'h_10_arakelyan.pdf', schoolBook: 'h-10-1', megabytes: 108 },
      { file: 'h_10_gevorgyan_sahakyan.pdf', schoolBook: 'h-10-2', megabytes: 45 },
      { file: 'h_11_gevorgyan_sahakyan.pdf', schoolBook: 'h-11', megabytes: 106 },
      { file: 'h_12_gevorgyan_sahakyan.pdf', schoolBook: 'h-12', megabytes: 44 },
      { file: 'e_10_sharigin.pdf', schoolBook: 'e-10-1', megabytes: 109 },
      { file: 'e_10_hakobyan.pdf', schoolBook: 'e-10-2', megabytes: 97 },
      { file: 'e_11_sharigin.pdf', schoolBook: 'e-11-1', megabytes: 31 },
      { file: 'e_11_hakobyan.pdf', schoolBook: 'e-11-2', megabytes: 126 },
      { file: 'e_12_sharigin.pdf', schoolBook: 'e-12-1', megabytes: 126 },
      { file: 'e_12_hakobyan.pdf', schoolBook: 'e-12-2', megabytes: 102 },
    ],
  },
];

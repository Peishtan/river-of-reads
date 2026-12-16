/** A Goodreads search for the book, which works without storing Goodreads ids. */
export const goodreadsUrl = (book: { title: string; author: string }) =>
  `https://www.goodreads.com/search?q=${encodeURIComponent(`${book.title} ${book.author}`.trim())}`;

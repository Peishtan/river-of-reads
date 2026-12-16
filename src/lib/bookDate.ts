/**
 * Parses a book's date in the reader's own time zone.
 * `new Date('2026-08-01')` means midnight UTC, which is still July 31 in the Americas.
 */
export function parseBookDate(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
}

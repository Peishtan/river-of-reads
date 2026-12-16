/** Works out everything the Tie-Up (the year-end story) shows, from any reader's books. */
import { Book, MonthData, VibeGroup, VIBES } from '@/data/readingData';
import { countStreams, findArchetype } from '@/lib/archetypes';
import { parseBookDate } from '@/lib/bookDate';

export interface TieUpBook extends Book {
  year: number;
  month: number;
}

export type BookKind = 'fiction' | 'true';

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const STREAMS = VIBES.filter(v => v !== 'current');

/** A year needs this many books before it is worth comparing with. */
const MIN_BOOKS_TO_COMPARE = 5;

export const bookKind = (book: { format?: string }): BookKind | null => {
  const format = (book.format || '').toLowerCase().replace(/[^a-z]/g, '');
  if (['fiction', 'shortstories', 'graphicnovel'].includes(format)) return 'fiction';
  if (['nonfiction', 'memoir'].includes(format)) return 'true';
  return null;
};

export const shortTitle = (title: string) => title.replace(/\s*\([^)]*\)\s*$/, '').split(':')[0].trim();

const bookTime = (b: TieUpBook) => (b.dateRead ? parseBookDate(b.dateRead) : new Date(b.year, b.month, 1)).getTime();

/** The Tie-Up to point readers to: this year's from December, last year's through January, otherwise none. */
export function tieUpSeason(now: Date): number | null {
  if (now.getMonth() === 11) return now.getFullYear();
  if (now.getMonth() === 0) return now.getFullYear() - 1;
  return null;
}

/** Years with enough books for a Tie-Up, latest first. The current year only counts from December. */
export function tieUpYears(data: MonthData[], now: Date): number[] {
  const counts = new Map<number, number>();
  data.forEach(m => counts.set(m.year, (counts.get(m.year) ?? 0) + m.books.length));
  const latest = tieUpSeason(now) ?? now.getFullYear() - 1;
  return [...counts]
    .filter(([year, count]) => year <= latest && count >= MIN_BOOKS_TO_COMPARE)
    .map(([year]) => year)
    .sort((a, b) => b - a);
}

/** Percent of books that are fiction, among those with a known format. */
function fictionShare(books: TieUpBook[]) {
  const kinds = books.map(bookKind).filter(Boolean);
  return kinds.length >= MIN_BOOKS_TO_COMPARE
    ? Math.round((100 * kinds.filter(k => k === 'fiction').length) / kinds.length)
    : null;
}

function flood(books: TieUpBook[], monthsSoFar: number) {
  const months = Array.from({ length: monthsSoFar }, (_, month) => {
    const inMonth = books.filter(b => b.month === month);
    const streams = Object.fromEntries(countStreams(inMonth)) as Partial<Record<VibeGroup, number>>;
    return { month, books: inMonth, streams };
  });
  const peak = months.reduce((a, b) => (b.books.length > a.books.length ? b : a));
  const others = months.filter(m => m !== peak);
  const usual = others.length ? Math.round(others.reduce((sum, m) => sum + m.books.length, 0) / others.length) : 0;
  return { months, peak, usual, isFlood: usual > 0 && peak.books.length >= 1.5 * usual };
}

function streamChanges(books: TieUpBook[], previous: TieUpBook[]) {
  if (previous.length < MIN_BOOKS_TO_COMPARE) return null;
  const now = new Map(countStreams(books));
  const before = new Map(countStreams(previous));
  const rows = STREAMS
    .map(stream => ({ stream, before: before.get(stream) ?? 0, now: now.get(stream) ?? 0 }))
    .filter(r => r.before + r.now > 0)
    .sort((a, b) => b.now - a.now);
  if (rows.length === 0) return null;
  const change = (r: (typeof rows)[number]) => r.now - r.before;
  const up = rows.reduce((a, b) => (change(b) > change(a) ? b : a));
  const down = rows.reduce((a, b) => (change(b) < change(a) ? b : a));
  const rose = change(up) > 0 ? up.stream : null;
  const ebbed = change(down) < 0 ? down.stream : null;
  // Biggest riser first, biggest faller last, the rest in between
  rows.sort((a, b) => {
    const place = (r: typeof a) => (r.stream === rose ? -1 : r.stream === ebbed ? 1 : 0);
    return place(a) - place(b);
  });
  return { rows, rose, ebbed };
}

function archetypeHistory(all: TieUpBook[], year: number) {
  const current = findArchetype(all.filter(b => b.year === year));
  if (!current) return null;
  const years = [...new Set(all.map(b => b.year))]
    .filter(y => y <= year && y > year - 6)
    .sort()
    .map(y => ({ year: y, books: all.filter(b => b.year === y) }))
    .filter(y => y.year === year || y.books.length >= MIN_BOOKS_TO_COMPARE)
    .flatMap(y => {
      const archetype = findArchetype(y.books);
      return archetype ? [{ year: y.year, archetype }] : [];
    });
  let start = years.length - 1;
  while (start > 0 && years[start - 1].archetype.name === current.name) start--;
  let previousStart = start;
  while (previousStart > 0 && years[previousStart - 1].archetype.name === years[start - 1].archetype.name) previousStart--;
  return {
    current,
    years,
    /** Index of the first year with the current archetype */
    turnedAt: start,
    previous: start > 0 ? { archetype: years[start - 1].archetype, years: start - previousStart } : null,
  };
}

export function computeTieUp(data: MonthData[], year: number, now: Date) {
  const all: TieUpBook[] = data.flatMap(m => m.books.map(b => ({ ...b, year: m.year, month: m.month })));
  const books = all.filter(b => b.year === year).sort((a, b) => bookTime(a) - bookTime(b));
  if (books.length === 0) return null;
  const previous = all.filter(b => b.year === year - 1);
  const soFar = year === now.getFullYear();

  const suggest = (kind: BookKind) =>
    books
      .filter(b => bookKind(b) === kind && b.rating >= 4)
      .sort((a, b) => b.rating - a.rating || bookTime(b) - bookTime(a))[0] ?? null;

  const fictionNow = fictionShare(books);
  const fictionBefore = fictionShare(previous);

  return {
    year,
    soFar,
    books,
    authors: new Set(books.map(b => b.author).filter(Boolean)).size,
    fiveStars: books.filter(b => b.rating === 5).length,
    streams: countStreams(books),
    flood: flood(books, soFar ? now.getMonth() + 1 : 12),
    fictionNow,
    crossover: fictionNow !== null && fictionBefore !== null ? { before: fictionBefore, now: fictionNow } : null,
    changes: streamChanges(books, previous),
    archetype: archetypeHistory(all, year),
    suggestions: { fiction: suggest('fiction'), true: suggest('true') },
  };
}

export type TieUp = NonNullable<ReturnType<typeof computeTieUp>>;

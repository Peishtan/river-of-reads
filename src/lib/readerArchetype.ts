import { endOfDay, format, startOfDay, subMonths } from 'date-fns';
import type { Book } from '@/data/readingData';
import { findArchetype } from '@/lib/archetypes';
import { parseBookDate } from '@/lib/bookDate';

/** Use recent reading when there is enough evidence, otherwise the full history. */
export function getReaderArchetype(books: Pick<Book, 'vibes' | 'dateRead'>[], now = new Date()) {
  const through = endOfDay(now).getTime();
  const since = startOfDay(subMonths(now, 12)).getTime();
  const dated = books.flatMap(book => {
    if (!book.dateRead) return [];
    const date = parseBookDate(book.dateRead);
    const time = date.getTime();
    if (!Number.isFinite(time) || time > through) return [];
    // The local date parser normalizes impossible dates; do not count those.
    if (/^\d{4}-\d{2}-\d{2}$/.test(book.dateRead) && format(date, 'yyyy-MM-dd') !== book.dateRead) return [];
    return [{ book, time }];
  });
  const recent = dated.filter(({ time }) => time >= since).map(({ book }) => book);
  const allTime = findArchetype(dated.map(({ book }) => book));
  const usesRecent = recent.length >= 8;
  const current = usesRecent ? findArchetype(recent) : allTime;
  if (!current) return null;
  const context = usesRecent
    ? `Based on ${recent.length} books in the past 12 months.`
    : 'Based on all-time reading — fewer than 8 books in the past 12 months.';
  const history = usesRecent && allTime && allTime.name !== current.name
    ? ` All-time: ${allTime.name}.`
    : '';
  return { ...current, context: context + history };
}
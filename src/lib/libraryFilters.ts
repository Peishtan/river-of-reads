import type { VibeGroup } from '@/data/readingData';
import { matchesQuery, ParsedQuery } from '@/lib/librarySearch';

export type FormatFilter = 'all' | 'fiction' | 'nonfiction';

export interface LibraryFilters {
  query: ParsedQuery | null;
  vibe: string;
  format: FormatFilter;
  year: number | null;
  /** 0-based, only applied together with a year */
  month: number | null;
  minRating: number | null;
}

interface FilterableBook {
  title: string;
  author: string;
  vibes: VibeGroup[];
  rating: number;
  format?: string;
  summary?: string;
  rawTags?: string[];
  year: number;
  month: number;
}

const matchesFormat = (format: string | undefined, filter: FormatFilter) => {
  if (filter === 'all') return true;
  const fmt = (format || '').toLowerCase().trim();
  if (filter === 'fiction') return fmt === 'fiction';
  return fmt === 'non-fiction' || fmt === 'nonfiction' || fmt === 'memoir';
};

/** Keeps the books that match every active filter. */
export function filterBooks<T extends FilterableBook>(books: T[], filters: LibraryFilters): T[] {
  return books.filter(b =>
    (filters.year === null || b.year === filters.year) &&
    (filters.year === null || filters.month === null || b.month === filters.month) &&
    (filters.minRating === null || b.rating >= filters.minRating) &&
    (filters.vibe === 'all' || b.vibes.includes(filters.vibe as VibeGroup)) &&
    matchesFormat(b.format, filters.format) &&
    (filters.query === null || matchesQuery(b, filters.query))
  );
}

/** Reads a whole number in [min, max] from a URL parameter, or null if it isn't one. */
export function parseIntParam(value: string | null, min: number, max: number): number | null {
  if (value === null || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n >= min && n <= max ? n : null;
}

import { describe, it, expect } from 'vitest';
import { filterBooks, parseIntParam, LibraryFilters } from '@/lib/libraryFilters';
import { parseQuery } from '@/lib/librarySearch';
import type { VibeGroup } from '@/data/readingData';

const book = (title: string, year: number, month: number, rating: number, format = 'Fiction', vibes: VibeGroup[] = ['escapist']) =>
  ({ title, author: 'Ann Author', year, month, rating, format, vibes });

const books = [
  book('New Favourite', 2026, 9, 5),
  book('New Fine', 2026, 9, 4),
  book('New Memoir', 2026, 2, 5, 'Memoir', ['life']),
  book('Old Favourite', 2025, 9, 5),
];
const none: LibraryFilters = { query: null, vibe: 'all', format: 'all', year: null, month: null, minRating: null };
const titles = (f: Partial<LibraryFilters>) => filterBooks(books, { ...none, ...f }).map(b => b.title);

describe('filterBooks', () => {
  it('returns everything when no filter is set', () => expect(titles({})).toHaveLength(4));
  it('combines year and rating', () =>
    expect(titles({ year: 2026, minRating: 5 })).toEqual(['New Favourite', 'New Memoir']));
  it('treats the rating as a minimum', () =>
    expect(titles({ year: 2026, minRating: 4 })).toHaveLength(3));
  it('combines every filter at once', () =>
    expect(titles({ year: 2026, month: 2, minRating: 5, format: 'nonfiction', vibe: 'life', query: parseQuery(' MEMOIR ', [2026]) })).toEqual(['New Memoir']));
  it('ignores a month without a year', () => expect(titles({ month: 2 })).toHaveLength(4));
});

describe('parseIntParam', () => {
  it('accepts numbers in range and rejects the rest', () => {
    expect(parseIntParam('0', 0, 11)).toBe(0);
    for (const v of [null, '', 'abc', '12', '-1', '1.5']) expect(parseIntParam(v, 0, 11)).toBeNull();
  });
});

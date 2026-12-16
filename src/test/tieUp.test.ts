import { describe, it, expect } from 'vitest';
import { computeTieUp, tieUpSeason, tieUpYears, shortTitle, bookKind } from '@/lib/tieUp';
import type { Book, MonthData, VibeGroup } from '@/data/readingData';

const NOW = new Date(2026, 11, 16);
const book = (o: Partial<Book> = {}): Book => ({ title: 'T', author: 'A', vibes: ['history'], rating: 3, pages: 250, format: 'Fiction', ...o });
const month = (year: number, m: number, n: number, o: Partial<Book> = {}): MonthData => ({ year, month: m, books: Array.from({ length: n }, () => book(o)) });

describe('computeTieUp', () => {
  it('returns null for a year without books', () => {
    expect(computeTieUp([month(2025, 0, 3)], 2026, NOW)).toBeNull();
  });

  it('finds the flood and compares it with the other months so far', () => {
    const t = computeTieUp([month(2026, 0, 11), month(2026, 7, 15)], 2026, NOW)!;
    expect(t.flood.months).toHaveLength(12);
    expect(t.flood.peak.month).toBe(7);
    expect(t.flood).toMatchObject({ usual: 1, isFlood: true });
    expect(computeTieUp([month(2026, 0, 2)], 2026, new Date(2026, 2, 1))!.flood.months).toHaveLength(3);
  });

  it('compares fiction with last year and counts memoir and short stories', () => {
    const t = computeTieUp([
      month(2025, 0, 6), month(2025, 1, 4, { format: 'Memoir' }),
      month(2026, 0, 3, { format: 'Short stories' }), month(2026, 1, 7, { format: 'Non-fiction' }),
    ], 2026, NOW)!;
    expect(t.crossover).toEqual({ before: 60, now: 30 });
  });

  it('leaves comparisons out when last year has too few books', () => {
    const t = computeTieUp([month(2025, 0, 4), month(2026, 0, 9)], 2026, NOW)!;
    expect(t.crossover).toBeNull();
    expect(t.changes).toBeNull();
  });

  it('puts the biggest riser first and the biggest faller last', () => {
    const v = (x: VibeGroup) => ({ vibes: [x] });
    const t = computeTieUp([
      month(2025, 0, 8, v('escapist')), month(2025, 1, 5, v('life')),
      month(2026, 0, 2, v('escapist')), month(2026, 1, 9, v('life')), month(2026, 2, 8, v('history')),
    ], 2026, NOW)!;
    expect(t.changes!.rows.map(r => r.stream)).toEqual(['history', 'life', 'escapist']);
    expect(t.changes).toMatchObject({ rose: 'history', ebbed: 'escapist' });
  });

  it('spots when the archetype turned', () => {
    const v = (x: VibeGroup) => ({ vibes: [x] });
    const t = computeTieUp([
      month(2023, 0, 6, v('escapist')), month(2024, 0, 6, v('escapist')),
      month(2025, 0, 6, v('life')), month(2026, 0, 6, v('life')),
    ], 2026, NOW)!;
    expect(t.archetype!.current.name).toBe('The Fly Fisher');
    expect(t.archetype!.turnedAt).toBe(2);
    expect(t.archetype!.previous).toMatchObject({ years: 2, archetype: { name: 'The White-Water Kayaker' } });
    expect(computeTieUp([month(2026, 0, 6)], 2026, NOW)!.archetype!.previous).toBeNull();
  });

  it('suggests the best and latest book of each kind', () => {
    const t = computeTieUp([
      { year: 2026, month: 0, books: [book({ title: 'Old', rating: 5 }), book({ title: 'Fine', rating: 3, format: 'Memoir' })] },
      { year: 2026, month: 5, books: [book({ title: 'New', rating: 5 })] },
    ], 2026, NOW)!;
    expect(t.suggestions.fiction!.title).toBe('New');
    expect(t.suggestions.true).toBeNull();
  });
});

describe('helpers', () => {
  it('lists years with enough books, and the current one only from December', () => {
    const data = [month(2023, 0, 4), month(2024, 0, 6), month(2025, 0, 3), month(2025, 4, 3), month(2026, 0, 9)];
    expect(tieUpYears(data, NOW)).toEqual([2026, 2025, 2024]);
    expect(tieUpYears(data, new Date(2026, 10, 30))).toEqual([2025, 2024]);
    expect(tieUpYears(data, new Date(2027, 1, 5))).toEqual([2026, 2025, 2024]);
  });
  it('only has a season in December and January', () => {
    expect(tieUpSeason(new Date(2026, 11, 1))).toBe(2026);
    expect(tieUpSeason(new Date(2027, 0, 31))).toBe(2026);
    expect(tieUpSeason(new Date(2027, 1, 1))).toBeNull();
  });
  it('shortens titles and sorts formats', () => {
    expect(shortTitle('Throne of Glass (Throne of Glass, #1)')).toBe('Throne of Glass');
    expect(shortTitle('Empire of AI: Dreams')).toBe('Empire of AI');
    expect(bookKind({ format: 'Graphic novel' })).toBe('fiction');
    expect(bookKind({})).toBeNull();
  });
});

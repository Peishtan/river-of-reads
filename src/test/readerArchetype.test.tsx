import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Book, MonthData, VibeGroup } from '@/data/readingData';
import { defaultVibeHSL } from '@/data/readingData';
import { getReaderArchetype } from '@/lib/readerArchetype';
import ReaderArchetype from '@/components/ReaderArchetype';

const state = vi.hoisted(() => ({ data: [] as MonthData[], loading: false, booksLoaded: true }));
vi.mock('@/contexts/ReadingDataContext', () => ({
  useReadingData: () => ({ ...state, riverColors: defaultVibeHSL }),
}));
const now = new Date(2026, 11, 17, 13);
const book = (dateRead: string | undefined, vibes: VibeGroup[] = ['life']): Book =>
  ({ title: 'Test book', author: '', rating: 4, pages: 200, dateRead, vibes });
const recent = (n: number) => Array.from({ length: n }, () => book('2026-06-01', ['history', 'life']));
const old = Array.from({ length: 30 }, () => book('2024-06-01', ['escapist']));
afterEach(() => { cleanup(); vi.useRealTimers(); state.loading = false; state.booksLoaded = true; });

describe('recent reader archetype', () => {
  it('uses eight recent books and mentions a different all-time identity', () => {
    const result = getReaderArchetype([...old, ...recent(8)], now);
    expect(result?.name).toBe('The River Keeper');
    expect(result?.context).toContain('All-time: The White-Water Kayaker.');
  });
  it('falls back to all-time with seven recent books', () => {
    expect(getReaderArchetype([...old, ...recent(7)], now)).toMatchObject({
      name: 'The White-Water Kayaker', context: expect.stringContaining('fewer than 8'),
    });
  });
  it('returns no badge for an empty library', () => {
    expect(getReaderArchetype([], now)).toBeNull();
  });
  it('excludes future books from both recent and all-time reading', () => {
    const future = Array.from({ length: 100 }, () => book('2026-12-18', ['escapist']));
    expect(getReaderArchetype([...recent(7), ...future], now)?.context).toContain('fewer than 8');
    expect(getReaderArchetype(future, now)).toBeNull();
  });
  it('ignores missing, invalid, and impossible dates', () => {
    expect(getReaderArchetype([book(undefined), book('no date'), book('2026-02-30')], now)).toBeNull();
  });
  it('includes today and the twelve-month boundary but excludes the previous day', () => {
    const result = getReaderArchetype([
      ...recent(6), book('2025-12-17'), book('2026-12-17'), book('2025-12-16'),
    ], now);
    expect(result?.context).toContain('8 books in the past 12 months');
  });
  it('does not repeat an unchanged all-time archetype', () => {
    expect(getReaderArchetype(recent(8), now)?.context).not.toContain('All-time:');
  });
  it('handles a large history without older books overriding the recent blend', () => {
    expect(getReaderArchetype([...Array.from({ length: 10000 }, () => old[0]), ...recent(8)], now)?.name).toBe('The River Keeper');
  });
  it('keeps an unclassified recent library from borrowing an old identity', () => {
    expect(getReaderArchetype([...old, ...Array.from({ length: 8 }, () => book('2026-06-01', ['current']))], now)).toBeNull();
  });
});

describe('badge details and loading', () => {
  it('opens details on tap and keyboard focus and closes on Escape', () => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    state.data = [{ year: 2026, month: 5, books: [...old, ...recent(8)] }];
    render(<ReaderArchetype />);
    const badge = screen.getByRole('button', { name: 'The River Keeper — archetype details' });
    fireEvent.click(badge);
    expect(screen.getByRole('tooltip').textContent).toContain('All-time: The White-Water Kayaker');
    fireEvent.keyDown(badge, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.focus(badge);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });
  it('hides the badge until book loading finishes', () => {
    state.data = [{ year: 2024, month: 5, books: old }]; state.booksLoaded = false;
    const view = render(<ReaderArchetype />);
    expect(screen.queryByRole('button')).toBeNull();
    state.booksLoaded = true; state.loading = true; view.rerender(<ReaderArchetype />);
    expect(screen.queryByRole('button')).toBeNull();
    state.loading = false; view.rerender(<ReaderArchetype />);
    expect(screen.getByRole('button')).toBeInTheDocument();
  });
});
import { describe, it, expect } from 'vitest';
import { parseQuery, matchesQuery, matchingSentence, describeQuery } from '@/lib/librarySearch';

const YEARS = [2025, 2026];
const book = (title: string, o: Partial<{ author: string; year: number; rating: number; format: string; summary: string; rawTags: string[] }> = {}) =>
  ({ title, author: 'Ann Author', year: 2026, rating: 5, format: 'Non-fiction', ...o });
const hit = (b: ReturnType<typeof book>, q: string) => matchesQuery(b, parseQuery(q, YEARS, new Date(2026, 11, 16)));

describe('parseQuery', () => {
  it('understands a whole sentence', () => {
    const q = parseQuery('5-star non-fiction books in 2026 about water', YEARS);
    expect(q).toMatchObject({ year: 2026, minRating: 5, maxRating: 5, format: 'nonfiction' });
    expect(q.keywords.map(k => k.word)).toEqual(['water']);
  });
  it('reads ratings as exact unless told otherwise', () => {
    expect(parseQuery('4 stars', YEARS)).toMatchObject({ minRating: 4, maxRating: 4 });
    for (const t of ['4+ stars', '4 stars and up', 'four star or higher', '4 stars+']) {
      expect(parseQuery(t, YEARS)).toMatchObject({ minRating: 4, maxRating: null, keywords: [] });
    }
  });
  it('understands this year and last year', () => {
    expect(parseQuery('last year', YEARS, new Date(2026, 0, 2)).year).toBe(2025);
  });
  it('only treats years with books in them as years', () => {
    expect(parseQuery('2034', YEARS)).toMatchObject({ year: null });
  });
});

describe('matchesQuery', () => {
  it('searches summaries and tags', () => {
    expect(hit(book('Inn', { summary: 'She lives with a talking fox.' }), 'talking fox')).toBe(true);
    expect(hit(book('Inn', { rawTags: ['adventure'] }), 'adventure')).toBe(true);
  });
  it('finds related words', () => {
    expect(hit(book('Is a River Alive?'), '5-star non-fiction 2026 about water')).toBe(true);
    expect(hit(book('Lunch', { summary: 'Two chefs.' }), 'food')).toBe(true);
  });
  it('matches other forms of a word', () => {
    expect(hit(book('X', { summary: 'A solo kayak trip.' }), 'kayaking')).toBe(true);
    expect(hit(book('X', { summary: 'She swims daily.' }), 'swimming')).toBe(true);
    expect(hit(book('X', { summary: 'Her job as a spy.' }), 'spies')).toBe(true);
  });
  it('applies rating, year and format together', () => {
    const q = '5-star non-fiction in 2026 about water';
    expect(hit(book('Water', { rating: 4 }), q)).toBe(false);
    expect(hit(book('Water', { year: 2025 }), q)).toBe(false);
    expect(hit(book('Water', { format: 'Fiction' }), q)).toBe(false);
    expect(hit(book('Water', { format: 'Memoir' }), q)).toBe(true);
  });
  it('does not match inside other words', () => {
    expect(hit(book('Fair Play', { summary: 'The air research.' }), 'ai')).toBe(false);
    expect(hit(book('Airplane Mode'), 'ai')).toBe(false);
    expect(hit(book('Research'), 'sea')).toBe(false);
    expect(hit(book('Research'), 'esearch')).toBe(true); // longer text matches anywhere in a title, as before
    expect(hit(book('Lab', { summary: 'Research.' }), 'sea')).toBe(false);
  });
  it('still finds exact titles that look like filters', () => {
    expect(hit(book('Memoirs of a Kamikaze', { format: 'Non-fiction' }), 'memoirs of a kamikaze')).toBe(true);
    expect(hit(book('2034: A Novel', { format: 'Fiction' }), '2034')).toBe(true);
  });
  it('copes with accents, curly quotes, plurals and odd characters', () => {
    expect(hit(book('X', { summary: 'Inès hides spies.' }), 'ines')).toBe(true);
    expect(hit(book('Earth’s End'), "earth's end")).toBe(true);
    expect(hit(book('X', { summary: 'One memory.' }), 'memories')).toBe(true);
    expect(hit(book('X'), '(((')).toBe(false);
  });
});

describe('explaining results', () => {
  it('shows the matching sentence only when the title does not explain it', () => {
    const q = parseQuery('fox', YEARS);
    expect(matchingSentence(book('Inn', { summary: 'An inn. It has a fox. The end.' }), q)).toBe('It has a fox.');
    expect(matchingSentence(book('Fox', { summary: 'A fox.' }), q)).toBeNull();
  });
  it('says what it understood, and stays quiet for plain words', () => {
    expect(describeQuery(parseQuery('5-star memoirs 2026', YEARS))).toBe('2026 · 5 stars · Memoir');
    expect(describeQuery(parseQuery('fox', YEARS))).toBeNull();
  });
});

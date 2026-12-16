/**
 * Plain-text search for the library. Runs in the browser, with no AI calls.
 * "5-star non-fiction books in 2026 about water" becomes a rating, a format, a year and the keyword "water".
 */

interface SearchableBook {
  title: string;
  author: string;
  rating: number;
  format?: string;
  summary?: string;
  rawTags?: string[];
  year: number;
}

interface Keyword {
  word: string;
  related: string[];
  pattern: RegExp;
}

export interface ParsedQuery {
  literal: string;
  year: number | null;
  minRating: number | null;
  maxRating: number | null;
  format: 'fiction' | 'nonfiction' | 'memoir' | null;
  keywords: Keyword[];
}

const STOP_WORDS = new Set(
  ('a about all an and any are at book books by find for from i in is me my of on or read reading show ' +
  'some that the to was were which with').split(' ')
);

/** Typing the word on the left also finds the words on the right. Edit freely. */
const RELATED_WORDS: Record<string, string[]> = {
  water: ['river', 'sea', 'ocean', 'lake', 'kayak', 'sailing', 'sailor', 'surfing', 'swimming', 'marine', 'underwater'],
  food: ['chef', 'cooking', 'cuisine', 'restaurant', 'recipe', 'kitchen', 'diner'],
  ai: ['artificial intelligence', 'openai', 'algorithm'],
  space: ['astronaut', 'nasa', 'planet', 'shuttle'],
  spy: ['espionage', 'cia', 'kgb', 'mi6'],
  murder: ['murdered', 'killer', 'killed'],
};

const NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[‘’]/g, "'").toLowerCase();

/** "chefs" → "chef", "memories" → "memory", "kayaking" → "kayak", "swimming" → "swim" */
const stem = (word: string) =>
  word.length > 6 && word.endsWith('ing') ? word.slice(0, -3).replace(/([gmnpt])\1$/, '$1')
    : word.length > 4 && word.endsWith('ies') ? `${word.slice(0, -3)}y`
    : word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1)
      : word;

/** Short words must match whole words ("ai" isn't "air"); longer ones match from the start ("kayak" finds "kayaking"). */
const wordPattern = (word: string) => {
  const base = stem(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const withPlural = base.endsWith('y') ? `${base.slice(0, -1)}(?:y|ies)` : base;
  return base.length <= 3 ? `${withPlural}s?(?![a-z0-9])` : withPlural;
};

const toKeyword = (word: string): Keyword => {
  const related = (RELATED_WORDS[word] ?? RELATED_WORDS[stem(word)] ?? []).filter(w => stem(w) !== stem(word));
  return {
    word,
    related,
    pattern: new RegExp(`(?<![a-z0-9])(?:${[word, ...related].map(wordPattern).join('|')})`),
  };
};

export function parseQuery(input: string, libraryYears: number[], today = new Date()): ParsedQuery {
  const literal = normalize(input).trim().replace(/\s+/g, ' ');
  const query: ParsedQuery = { literal, year: null, minRating: null, maxRating: null, format: null, keywords: [] };
  let rest = ` ${literal} `;
  const take = (pattern: RegExp, apply: (m: RegExpExecArray) => void) => {
    const m = pattern.exec(rest);
    if (!m) return;
    apply(m);
    rest = `${rest.slice(0, m.index)} ${rest.slice(m.index + m[0].length)}`;
  };

  take(/\b([1-5]|one|two|three|four|five)\s*(\+)?[\s-]*stars?\b(\s*(?:\+|(?:and|or)\s+(?:up|above|more|higher)))?/, m => {
    query.minRating = NUMBER_WORDS[m[1]] ?? Number(m[1]);
    query.maxRating = m[2] || m[3] ? null : query.minRating;
  });
  take(/\b(this|last) year\b/, m => { query.year = today.getFullYear() - (m[1] === 'last' ? 1 : 0); });
  take(/\bnon[\s-]?fiction\b/, () => { query.format = 'nonfiction'; });
  if (!query.format) take(/\bmemoirs?\b/, () => { query.format = 'memoir'; });
  if (!query.format) take(/\b(?:fiction|novels?)\b/, () => { query.format = 'fiction'; });

  const words = rest.match(/[\p{L}\p{N}']+/gu) ?? [];
  const keywords = new Set<string>();
  for (const word of words) {
    // Only years you have books from, so "2034" still finds the novel
    if (query.year === null && libraryYears.includes(Number(word))) query.year = Number(word);
    else if (!STOP_WORDS.has(word)) keywords.add(word);
  }
  query.keywords = [...keywords].map(toKeyword);
  return query;
}

const formatMatches = (format: string | undefined, wanted: ParsedQuery['format']) => {
  if (wanted === null) return true;
  const fmt = normalize(format || '').replace('-', '').trim();
  return wanted === 'nonfiction' ? fmt === 'nonfiction' || fmt === 'memoir' : fmt === wanted;
};

/** The whole search appears in the title or author. One to three letters must start a word, so "ai" doesn't find "Fair". */
const headingContains = (heading: string, literal: string) =>
  literal.length > 3
    ? heading.includes(literal)
    : !(literal in RELATED_WORDS) && new RegExp(`(?<![a-z0-9])${literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(heading);

export function matchesQuery(book: SearchableBook, query: ParsedQuery): boolean {
  if (!query.literal) return true;
  const heading = normalize(`${book.title}\n${book.author}`);
  if (headingContains(heading, query.literal)) return true; // an exact title or author always wins

  const understood = query.year !== null || query.minRating !== null || query.format !== null || query.keywords.length > 0;
  if (!understood) return false;
  if (query.year !== null && book.year !== query.year) return false;
  if (query.minRating !== null && book.rating < query.minRating) return false;
  if (query.maxRating !== null && book.rating > query.maxRating) return false;
  if (!formatMatches(book.format, query.format)) return false;

  const text = `${heading}\n${normalize((book.rawTags ?? []).join('\n'))}\n${normalize(book.summary ?? '')}`;
  return query.keywords.every(k => k.pattern.test(text));
}

/** The summary sentence that explains a match, or null if the title and author already do. */
export function matchingSentence(book: SearchableBook, query: ParsedQuery): string | null {
  if (!book.summary) return null;
  const heading = normalize(`${book.title}\n${book.author}`);
  if (!query.literal || headingContains(heading, query.literal)) return null;
  const unexplained = query.keywords.filter(k => !k.pattern.test(heading));
  if (unexplained.length === 0) return null;
  const sentences = book.summary.match(/[^.!?]+[.!?]*["”]?\s*/g) ?? [book.summary];
  return sentences.find(s => unexplained.some(k => k.pattern.test(normalize(s))))?.trim() ?? null;
}

/** What the search understood, shown under the search box. */
export function describeQuery(query: ParsedQuery): string | null {
  const parts: string[] = [];
  if (query.year !== null) parts.push(String(query.year));
  if (query.minRating !== null) {
    parts.push(query.maxRating === null && query.minRating < 5 ? `${query.minRating}+ stars` : `${query.minRating} ${query.minRating === 1 ? 'star' : 'stars'}`);
  }
  if (query.format) parts.push({ fiction: 'Fiction', nonfiction: 'Non-fiction & Memoir', memoir: 'Memoir' }[query.format]);
  const hasRelated = query.keywords.some(k => k.related.length > 0);
  if (parts.length === 0 && !hasRelated) return null;
  query.keywords.forEach(k => {
    parts.push(`“${k.word}”${k.related.length ? ` and related words (${k.related.slice(0, 3).join(', ')}…)` : ''}`);
  });
  return parts.join(' · ');
}

import type { VibeGroup } from '@/data/readingData';

// SVG icons as minimal silhouettes
export const archetypeIcons: Record<string, (color1: string, color2: string, gradientId?: string) => JSX.Element> = {
  kayaker: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Kayaker silhouette */}
      <path d="M20 38c4-2 8-3 12-3s8 1 12 3" stroke={`url(#${id})`} strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="32" cy="26" rx="5" ry="5.5" fill={`url(#${id})`} />
      <path d="M28 31c0 3 1 5 4 7m4-7c0 3-1 5-4 7" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <path d="M14 35l36-6" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      {/* Water ripples */}
      <path d="M10 44q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M8 48q10-2 20 0t20 0" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.25" />
    </svg>
  ),
  fisher: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Fisher with rod */}
      <ellipse cx="28" cy="20" rx="4.5" ry="5" fill={`url(#${id})`} />
      <path d="M28 25v12" stroke={`url(#${id})`} strokeWidth="1.8" />
      <path d="M24 37h8" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 22c6-8 14-10 18-8" stroke={`url(#${id})`} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M48 14v4" stroke={`url(#${id})`} strokeWidth="0.8" opacity="0.5" />
      {/* Water */}
      <path d="M10 42q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M8 46q10-2 20 0t20 0" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.25" />
    </svg>
  ),
  cartographer: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Compass / map */}
      <circle cx="32" cy="28" r="12" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <circle cx="32" cy="28" r="1.5" fill={`url(#${id})`} />
      <path d="M32 18v4m0 12v4m-10-10h4m12 0h4" stroke={`url(#${id})`} strokeWidth="1" opacity="0.6" />
      <path d="M32 28l-4-8 4 3 4-3-4 8z" fill={`url(#${id})`} opacity="0.7" />
      {/* Water */}
      <path d="M10 46q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M8 50q10-2 20 0t20 0" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.25" />
    </svg>
  ),
  engineer: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Lock / gear */}
      <circle cx="32" cy="26" r="10" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <circle cx="32" cy="26" r="4" stroke={`url(#${id})`} strokeWidth="1.2" fill="none" />
      {/* Gear teeth */}
      <path d="M32 14v3m0 18v3m-12-12h3m18 0h3" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M23.5 17.5l2 2m13 13l2 2m-2-17l-2 2m-13 13l-2 2" stroke={`url(#${id})`} strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      {/* Water */}
      <path d="M10 44q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M8 48q10-2 20 0t20 0" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.25" />
    </svg>
  ),
  diver: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Diver */}
      <ellipse cx="32" cy="22" rx="5" ry="5.5" fill={`url(#${id})`} />
      <path d="M32 27c-1 4-3 8-6 12m6-12c1 4 3 8 6 12" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <path d="M27 30c-3-1-6 0-8 2m14-2c3-1 6 0 8 2" stroke={`url(#${id})`} strokeWidth="1.2" fill="none" opacity="0.7" />
      {/* Bubbles */}
      <circle cx="38" cy="16" r="1.5" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.5" />
      <circle cx="40" cy="12" r="1" stroke={`url(#${id})`} strokeWidth="0.6" fill="none" opacity="0.35" />
      <circle cx="42" cy="9" r="0.7" stroke={`url(#${id})`} strokeWidth="0.5" fill="none" opacity="0.25" />
      {/* Water */}
      <path d="M10 44q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
    </svg>
  ),
  explorer: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Branching delta paths */}
      <path d="M32 14v10m0 0l-12 18m12-18l12 18m-12-18l-5 18m5-18l5 18" stroke={`url(#${id})`} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />
      <circle cx="32" cy="12" r="3" fill={`url(#${id})`} opacity="0.8" />
      {/* Water */}
      <path d="M10 46q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
    </svg>
  ),
  submariner: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Submarine */}
      <ellipse cx="32" cy="30" rx="16" ry="7" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <path d="M28 23v-4h8v4" stroke={`url(#${id})`} strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <circle cx="24" cy="30" r="2" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.6" />
      <circle cx="32" cy="30" r="2" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.6" />
      <circle cx="40" cy="30" r="2" stroke={`url(#${id})`} strokeWidth="0.8" fill="none" opacity="0.6" />
      {/* Bubbles */}
      <circle cx="36" cy="16" r="1.2" stroke={`url(#${id})`} strokeWidth="0.6" fill="none" opacity="0.4" />
      <circle cx="38" cy="12" r="0.8" stroke={`url(#${id})`} strokeWidth="0.5" fill="none" opacity="0.3" />
      {/* Water */}
      <path d="M10 42q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.3" />
    </svg>
  ),
  keeper: (c1, c2, id = 'arch-grad') => (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} stopOpacity="0.9" />
          <stop offset="100%" stopColor={c2} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      {/* Lantern / lighthouse */}
      <rect x="28" y="18" width="8" height="20" rx="1" stroke={`url(#${id})`} strokeWidth="1.5" fill="none" />
      <path d="M26 38h12" stroke={`url(#${id})`} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M30 18v-4h4v4" stroke={`url(#${id})`} strokeWidth="1" fill="none" />
      {/* Light rays */}
      <path d="M32 14l-6-4m6 4l6-4m-6 4v-6" stroke={`url(#${id})`} strokeWidth="0.8" opacity="0.5" strokeLinecap="round" />
      <rect x="30" y="24" width="4" height="4" rx="0.5" fill={`url(#${id})`} opacity="0.3" />
      {/* Water */}
      <path d="M10 44q8-3 16 0t16 0" stroke={`url(#${id})`} strokeWidth="1" fill="none" opacity="0.4" />
    </svg>
  ),
};

interface ArchetypeRule {
  match: (sorted: [VibeGroup, number][], total: number) => boolean;
  archetype: { name: string; description: string };
  iconKey: string;
}

const archetypeRules: ArchetypeRule[] = [
  // Combo archetypes first (more specific)
  {
    match: (s) => {
      const top2 = new Set(s.slice(0, 2).map(([v]) => v));
      return top2.has('escapist') && top2.has('ideas');
    },
    archetype: { name: 'The Submarine Pilot', description: 'Dives deep into speculative worlds where ideas and adventure merge beneath the surface.' },
    iconKey: 'submariner',
  },
  {
    match: (s) => {
      const top2 = new Set(s.slice(0, 2).map(([v]) => v));
      return top2.has('history') && top2.has('life');
    },
    archetype: { name: 'The River Keeper', description: 'Tends the currents between past and present, finding meaning where history meets lived experience.' },
    iconKey: 'keeper',
  },
  // Dominant archetypes
  {
    match: (s, t) => s[0][0] === 'escapist' && s[0][1] / t > 0.28,
    archetype: { name: 'The White-Water Kayaker', description: 'Chases the rapids — drawn to adventure, world-building, and the thrill of the unknown.' },
    iconKey: 'kayaker',
  },
  {
    match: (s, t) => s[0][0] === 'life' && s[0][1] / t > 0.28,
    archetype: { name: 'The Fly Fisher', description: 'Reads the subtle currents — patient, reflective, casting lines into the deeper waters of life.' },
    iconKey: 'fisher',
  },
  {
    match: (s, t) => s[0][0] === 'history' && s[0][1] / t > 0.28,
    archetype: { name: 'The Cartographer', description: 'Maps the world through its stories — charting wars, civilizations, and the tides of time.' },
    iconKey: 'cartographer',
  },
  {
    match: (s, t) => s[0][0] === 'ideas' && s[0][1] / t > 0.28,
    archetype: { name: 'The Lock Engineer', description: 'Tinkers with ideas and tests the current against logic — fascinated by how systems work.' },
    iconKey: 'engineer',
  },
  {
    match: (s, t) => s[0][0] === 'nature' && s[0][1] / t > 0.28,
    archetype: { name: 'The Drift Diver', description: 'Lets the current carry through wild places — drawn to the ocean, the land, and the untamed.' },
    iconKey: 'diver',
  },
  // Fallback: even spread
  {
    match: () => true,
    archetype: { name: 'The Delta Explorer', description: 'Reading branches in every direction — no single current defines the journey, and that\'s the beauty of it.' },
    iconKey: 'explorer',
  },
];

/** Counts books per stream, leaving out the Main Current, biggest first. */
export function countStreams(books: { vibes: VibeGroup[] }[]): [VibeGroup, number][] {
  const counts = new Map<VibeGroup, number>();
  books.forEach(b => b.vibes.forEach(v => {
    if (v !== 'current') counts.set(v, (counts.get(v) ?? 0) + 1);
  }));
  return [...counts].sort((a, b) => b[1] - a[1]);
}

/** Works out a reader's archetype from their books, or null if none belong to a stream. */
export function findArchetype(books: { vibes: VibeGroup[] }[]) {
  const sorted = countStreams(books);
  if (sorted.length === 0) return null;
  const total = sorted.reduce((sum, [, n]) => sum + n, 0);
  const rule = archetypeRules.find(r => r.match(sorted, total))!;
  return { ...rule.archetype, iconKey: rule.iconKey, topStreams: sorted.slice(0, 2).map(([v]) => v) };
}

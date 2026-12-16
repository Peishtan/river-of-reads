/**
 * The Tie-Up cards. Each is drawn at 540 × 960 and scaled to fit.
 * They use inline styles and plain colours only, because the share image is made with
 * html2canvas, which can't read color-mix() or font-variant-numeric.
 */
import { CSSProperties, KeyboardEvent, PointerEvent, ReactNode, useRef, useState } from 'react';
import { VibeGroup, vibeLabels } from '@/data/readingData';
import { archetypeIcons } from '@/lib/archetypes';
import { goodreadsUrl } from '@/lib/goodreads';
import { BookKind, MONTH_NAMES, shortTitle, STREAMS, TieUp, TieUpBook } from '@/lib/tieUp';
import { band, Point, riverBands, windingPoint, windingStretch } from '@/lib/tieUpShapes';

export const CARD_WIDTH = 540;
export const CARD_HEIGHT = 960;

const INK = '#dde3e3';
const MUTED = '#a9b5ba';
const GOLD = '#ecb22f';
const TEAL = '#48b5a5';
const CLAY = '#bf6640';
const NIGHT = '#101418';
const DEEP = '#0d2a2d';
const SERIF = "'Tie Up Numerals', 'Playfair Display', Georgia, serif";
export const SITE = 'river-of-reads.lovable.app';
/** The share image is drawn a little smaller, so Instagram's own header doesn't cover the headlines. */
const SHARE_SCALE = 0.9;
/** How far drawings run past each side, so they still reach the edge at that size. */
const BLEED = 40;

export interface Pick {
  book: TieUpBook;
  line: string;
}

export interface CardProps {
  tieUp: TieUp;
  colors: Record<VibeGroup, string>;
  /** "Peishan’s" or "My" */
  whose: string;
  picks: Partial<Record<BookKind, Pick>>;
  position: { index: number; total: number };
  /** Off for the share image, which leaves out buttons and hints */
  interactive: boolean;
  active: boolean;
  onNext: () => void;
  onOpenBook: (book: TieUpBook) => void;
  onOpenStream: (stream: VibeGroup) => void;
}

const at = (left: number, top: number, width: number, style: CSSProperties = {}): CSSProperties =>
  ({ position: 'absolute', left, top, width, margin: 0, ...style });

const Heading = ({ top = 60, size = 56, children, style }: { top?: number; size?: number; children: ReactNode; style?: CSSProperties }) => (
  <h2 style={at(40, top, 470, { fontFamily: SERIF, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: '.01em', ...style })}>{children}</h2>
);

// Positioned by a wrapper, because html2canvas copies the svg's own styles into the image it draws
const Art = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div style={{ position: 'absolute', left: -BLEED, top: 0, pointerEvents: 'none' }}>
    <svg
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      width={CARD_WIDTH + 2 * BLEED} height={CARD_HEIGHT} viewBox={`${-BLEED} 0 ${CARD_WIDTH + 2 * BLEED} ${CARD_HEIGHT}`}
      style={{ display: 'block', maxWidth: 'none' }}
    >
      {children}
    </svg>
  </div>
);

const Frame = ({ ground, ink = INK, muted = MUTED, on = GOLD, off = '#3a4449', card, children }: {
  ground: string; ink?: string; muted?: string; on?: string; off?: string; card: CardProps; children: ReactNode;
}) => {
  const { position: { index, total }, interactive, active, onNext } = card;
  const last = index === total - 1;
  const shareLayer: CSSProperties = interactive ? {} : {
    position: 'absolute', left: 0, top: 0, width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${SHARE_SCALE})`, transformOrigin: '50% 100%',
  };
  return (
    <div style={{
      position: 'relative', width: CARD_WIDTH, height: CARD_HEIGHT, boxSizing: 'border-box', overflow: 'hidden',
      background: ground, color: ink, fontFamily: "'Source Sans 3', sans-serif", fontSize: 22, lineHeight: 1.35, textAlign: 'left',
    }}>
      <div style={shareLayer}>
        {children}
        <span style={at(40, 894, interactive ? 380 : 460, { fontSize: 18, lineHeight: '26px', color: muted })}>
          {interactive ? SITE : `${card.whose} Tie-Up ${card.tieUp.year} · ${SITE}`}
        </span>
      </div>
      {interactive && (
        <div aria-hidden="true" style={{ position: 'absolute', left: 40, right: 40, top: 24, display: 'flex', gap: 6 }}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= index ? on : off }} />
          ))}
        </div>
      )}
      {interactive && (
        <button
          type="button" onClick={onNext} tabIndex={active ? 0 : -1} aria-label={last ? 'Start again' : 'Next card'}
          style={{
            position: 'absolute', right: 34, bottom: 22, width: 60, height: 60, borderRadius: 30, border: `1.5px solid ${muted}`,
            background: 'transparent', color: ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 2,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={last ? 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4' : 'M9 5l7 7-7 7'} />
          </svg>
        </button>
      )}
    </div>
  );
};

/** A moored sea kayak. The hull and post go behind the river, the rope in front. */
const Hull = () => (
  <>
    <rect x="56" y="412" width="20" height="130" rx="4" fill="#8a6038" />
    <rect x="52" y="406" width="28" height="10" rx="3" fill="#a87a4b" />
    <path d="M168 520C205 510 235 506 270 506C308 506 342 510 384 518C372 548 330 566 272 566C214 566 180 550 168 520Z" fill="#f1ead9" />
    <path d="M168 520C205 510 235 506 270 506C308 506 342 510 384 518C380 526 372 530 366 532L186 532C178 530 171 526 168 520Z" fill={GOLD} />
    <ellipse cx="274" cy="507" rx="31" ry="6" fill="#1b1606" stroke="#b07f12" strokeWidth="3" />
    <path d="M204 514l26 4M204 519l26-5M324 513l26 5M324 517l26-3" stroke="#8a6410" strokeWidth="2" strokeLinecap="round" />
  </>
);
const Rope = () => (
  <path d="M72 438C84 524 128 530 172 520M58 432h16M58 438h16M58 444h16" fill="none" stroke="#e8cf9c" strokeWidth="4" strokeLinecap="round" />
);

const River = ({ card, xs, tops, widths }: { card: CardProps; xs: number[]; tops: number[]; widths: number[] }) => {
  const streams = card.tieUp.streams.length ? card.tieUp.streams : ([['current', 1]] as [VibeGroup, number][]);
  return (
    <>
      {riverBands(xs, tops, widths, streams.map(([, count]) => count)).map((d, i) => (
        <path key={streams[i][0]} d={d} fill={card.colors[streams[i][0]]} />
      ))}
    </>
  );
};

const ArchetypeBadge = ({ card, size, iconKey, streams, id, style }: {
  card: CardProps; size: number; iconKey: string; streams: VibeGroup[]; id: string; style?: CSSProperties;
}) => {
  const first = card.colors[streams[0]];
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size / 2, border: `${size > 150 ? 5 : 3}px solid ${first}`, background: NIGHT, overflow: 'hidden', flexShrink: 0, padding: size * 0.06, ...style }}>
      {archetypeIcons[iconKey](first, card.colors[streams[1] ?? streams[0]], `${id}-${card.interactive ? 'live' : 'share'}`)}
    </div>
  );
};

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

/* ── 1 Cover ── */
const Cover = (card: CardProps) => (
  <Frame ground={DEEP} muted="#b9cccb" off="#33494b" card={card}>
    <Art label="A yellow kayak tied to a post on a river of coloured currents">
      <Hull />
      <River card={card} xs={[-60, -10, 66, 176, 372, 462, 550, 600]} tops={[620, 590, 500, 540, 540, 420, 350, 330]} widths={[225, 230, 250, 270, 290, 360, 410, 420]} />
      <Rope />
    </Art>
    <Heading top={62} size={128} style={{ left: 36, lineHeight: 0.98, letterSpacing: '-.01em', color: '#f1f5f4' }}>
      Tie-Up<br />{card.tieUp.year}
    </Heading>
    <p style={at(40, 330, 460, { fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: '#f1f5f4' })}>{card.whose} year in books</p>
  </Frame>
);

/* ── 2 Books ── */
const GRID = { left: 35, top: 495, width: 468, height: 312 };

const Books = (card: CardProps) => {
  const { books, authors, fiveStars, soFar } = card.tieUp;
  const [picked, setPicked] = useState(-1);
  const gridRef = useRef<HTMLDivElement>(null);
  let columns = 12;
  while (Math.ceil(books.length / columns) * (GRID.width / columns) > GRID.height) columns++;
  const cell = GRID.width / columns;
  const book = card.interactive ? books[picked] : undefined;

  const pickAt = (e: PointerEvent) => {
    const box = gridRef.current!.getBoundingClientRect();
    const scale = box.width / GRID.width;
    const column = Math.min(columns - 1, Math.max(0, Math.floor((e.clientX - box.left) / (cell * scale))));
    const row = Math.max(0, Math.floor((e.clientY - box.top) / (cell * scale)));
    setPicked(Math.min(books.length - 1, row * columns + column));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
    if (step) {
      e.preventDefault();
      e.stopPropagation();
      setPicked(p => (p < 0 ? 0 : Math.min(books.length - 1, Math.max(0, p + step))));
    } else if (e.key === 'Enter' && book) {
      card.onOpenBook(book);
    }
  };

  return (
    <Frame ground={NIGHT} card={card}>
      <Heading top={44} size={books.length > 99 ? 230 : 280} style={{ left: 28, lineHeight: 1, letterSpacing: '-.02em', color: TEAL, width: 500 }}>{books.length}</Heading>
      <p style={at(40, 374, 460, { fontSize: 30 })}>
        {books.length === 1 ? 'book' : 'books'}{soFar ? ' so far' : ''}{authors > 1 ? `, by ${authors} authors` : ''}
      </p>
      {fiveStars > 0 && (
        <p style={at(40, 420, 460, { fontSize: 30, fontWeight: 700, color: GOLD })}>{fiveStars} of them got five stars.</p>
      )}
      <div
        ref={gridRef}
        role={card.interactive ? 'slider' : undefined}
        aria-label={card.interactive ? 'Books in the order you read them' : undefined}
        aria-valuemin={card.interactive ? 1 : undefined}
        aria-valuemax={card.interactive ? books.length : undefined}
        aria-valuenow={card.interactive ? Math.max(1, picked + 1) : undefined}
        aria-valuetext={card.interactive ? (book ? `${book.title}, ${plural(book.rating, 'star')}` : 'No book chosen') : undefined}
        tabIndex={card.interactive && card.active ? 0 : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); pickAt(e); }}
        onPointerMove={e => { if (e.buttons || e.pointerType === 'mouse') pickAt(e); }}
        style={{ ...at(GRID.left, GRID.top, GRID.width), height: GRID.height, touchAction: 'none', cursor: card.interactive ? 'pointer' : undefined }}
      >
        <svg aria-hidden="true" width={GRID.width} height={GRID.height} viewBox={`0 0 ${GRID.width} ${GRID.height}`} style={{ display: 'block' }}>
          {books.map((b, i) => {
            const five = b.rating === 5;
            return (
              <circle
                key={i} cx={(i % columns + 0.5) * cell} cy={(Math.floor(i / columns) + 0.5) * cell}
                r={cell * (five ? 0.385 : 0.256)} fill={five ? GOLD : '#2f6f69'}
                stroke={b === book ? '#ffffff' : 'none'} strokeWidth={3}
              />
            );
          })}
        </svg>
      </div>
      {card.interactive && (
        <div aria-live="polite" style={at(40, 814, 400, { height: 66 })}>
          {book ? (
            <button
              type="button" onClick={() => card.onOpenBook(book)} tabIndex={card.active ? 0 : -1}
              style={{ display: 'block', width: '100%', padding: 0, border: 0, background: 'none', color: INK, textAlign: 'left', cursor: 'pointer' }}
            >
              <span style={{ display: 'block', fontFamily: SERIF, fontWeight: 700, fontSize: 25, lineHeight: '32px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{shortTitle(book.title)}</span>
              <span style={{ display: 'block', fontSize: 20, lineHeight: '28px', color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                <span style={{ color: GOLD }}>{'★'.repeat(book.rating)}</span> {book.author && `${book.author}, `}{MONTH_NAMES[book.month].slice(0, 3)}
              </span>
            </button>
          ) : (
            <p style={{ margin: 0, fontSize: 21, lineHeight: '32px', color: MUTED }}>Tap a dot to see the book.</p>
          )}
        </div>
      )}
    </Frame>
  );
};

/* ── 3 The flood ── */
const ROW = 50;
const FIRST_ROW = 262;

const Flood = (card: CardProps) => {
  const { months, peak, usual, isFlood } = card.tieUp.flood;
  const [open, setOpen] = useState<number | null>(null);
  const scale = Math.min(60, 330 / Math.max(1, peak.books.length));
  const name = MONTH_NAMES[peak.month];
  const edges: Point[][] = Array.from({ length: STREAMS.length + 1 }, () => []);
  months.forEach(({ month, books, streams }) => {
    const y = FIRST_ROW + month * ROW;
    const width = Math.max(4, books.length * scale);
    let x = Math.min(330 + 18 * Math.sin(month * 0.9) - width / 2, 518 - width);
    const total = STREAMS.reduce((sum, s) => sum + (streams[s] ?? 0), 0);
    edges[0].push([x, y]);
    STREAMS.forEach((s, i) => {
      x += width * (total ? (streams[s] ?? 0) / total : 1 / STREAMS.length);
      edges[i + 1].push([x, y]);
    });
  });
  const extend = (p: Point[]): Point[] => [[p[0][0], p[0][1] - 18], ...p, [p[p.length - 1][0], p[p.length - 1][1] + 18]];
  const opened = card.interactive && open !== null ? months[open] : null;

  return (
    <Frame ground="#14224a" muted="#b4c2e2" off="#3a4870" card={card}>
      <Art label={`A river of months. It is widest in ${name}, with ${plural(peak.books.length, 'book')}.`}>
        {STREAMS.map((s, i) => <path key={s} d={band(extend(edges[i]), extend(edges[i + 1]), true)} fill={card.colors[s]} />)}
      </Art>
      <Heading style={{ color: '#fff' }}>{isFlood ? <>Then came the<br />{name} flood</> : <>{name}<br />ran highest</>}</Heading>
      <p style={at(40, 190, 470, { fontSize: 24, color: '#d5def2' })}>
        {plural(peak.books.length, 'book')} in one month.{usual > 0 && ` Your usual is ${usual}.`}
      </p>
      {months.map(({ month, books }) => {
        const label = `${MONTH_NAMES[month].slice(0, 3)} ${books.length}`;
        const style = at(0, FIRST_ROW + month * ROW - ROW / 2, CARD_WIDTH, {
          height: ROW, padding: '0 0 0 40px', border: 0, background: 'none', textAlign: 'left', font: 'inherit', fontSize: 20, lineHeight: `${ROW}px`,
          color: month === peak.month ? '#fff' : '#b4c2e2', fontWeight: month === peak.month ? 700 : 400,
        });
        return card.interactive && books.length ? (
          <button key={month} type="button" tabIndex={card.active ? 0 : -1} onClick={() => setOpen(month)} aria-label={`${MONTH_NAMES[month]}, ${plural(books.length, 'book')}`} style={{ ...style, cursor: 'pointer' }}>{label}</button>
        ) : <div key={month} style={style}>{label}</div>;
      })}
      {card.interactive && !opened && <p style={at(40, 846, 380, { fontSize: 21, color: '#b4c2e2' })}>Tap a month to see its books.</p>}
      {opened && (
        <div style={{ position: 'absolute', left: 20, right: 20, top: 250, bottom: 96, borderRadius: 16, background: '#0c1734', border: '1px solid #3a4870', display: 'flex', flexDirection: 'column', zIndex: 3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 8px 8px 24px' }}>
            <h3 style={{ margin: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 30 }}>{MONTH_NAMES[opened.month]}</h3>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" style={{ width: 60, height: 60, border: 0, background: 'none', color: '#d5def2', cursor: 'pointer' }}>
              <svg width="28" height="28" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" style={{ margin: 'auto' }}><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <ul style={{ margin: 0, padding: '0 12px 12px', listStyle: 'none', overflowY: 'auto', overscrollBehavior: 'contain' }}>
            {opened.books.map((b, i) => (
              <li key={i}>
                <button type="button" onClick={() => card.onOpenBook(b)} style={{ width: '100%', minHeight: 60, padding: '8px 12px', border: 0, background: 'none', color: '#fff', textAlign: 'left', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: 22, lineHeight: 1.2 }}>{shortTitle(b.title)}</span>
                  <span aria-label={plural(b.rating, 'star')} style={{ flexShrink: 0, fontSize: 18, color: GOLD }}>{'★'.repeat(b.rating)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Frame>
  );
};

/* ── 4 Fiction and true stories ── */
const Crossover = (card: CardProps) => {
  const { before, now } = card.tieUp.crossover!;
  const { year } = card.tieUp;
  const TOP = 350, TALL = 400, GAP = 26;
  // The larger share runs on top at each end
  const end = (fiction: number) => {
    const share = { fiction, true: 100 - fiction };
    const first: BookKind = fiction >= 50 ? 'fiction' : 'true';
    const split = TOP + (share[first] / 100) * TALL;
    const span = (kind: BookKind): Point => (kind === first ? [TOP, split] : [split + GAP, TOP + TALL + GAP]);
    return { share, fiction: span('fiction'), true: span('true') };
  };
  const left = end(before), right = end(now);
  const flow = (kind: BookKind) => {
    const line = (i: 0 | 1): Point[] => [[-40, left[kind][i]], [150, left[kind][i]], [390, right[kind][i]], [580, right[kind][i]]];
    return band(line(0), line(1));
  };
  const [title, text] =
    before >= 50 && now < 50 ? [<>You crossed over<br />to true stories</>, 'Non-fiction and memoir overtook fiction.']
      : before < 50 && now >= 50 ? [<>You crossed over<br />to fiction</>, 'Fiction overtook non-fiction and memoir.']
        : Math.abs(now - before) < 5 ? [<>You kept<br />your course</>, 'Fiction and true stories held about steady.']
          : [now > before ? <>Fiction<br />gained ground</> : <>True stories<br />gained ground</>, `${now >= 50 ? 'Fiction is' : 'True stories are'} still your main current.`];

  const label = (side: 'left' | 'right', kind: BookKind) => {
    const { share, [kind]: [top, bottom] } = side === 'left' ? left : right;
    const height = bottom - top;
    const color = kind === 'fiction' ? '#fff' : '#08221f';
    const word = kind === 'fiction' ? 'Fiction' : 'True stories';
    const box = at(side === 'left' ? 40 : 340, 0, 160, { textAlign: side, color });
    if (height < 34) return null;
    return height >= 110 ? (
      <div key={side + kind} style={{ ...box, top: top + height / 2 - 48 }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 58, lineHeight: '62px' }}>{share[kind]}%</div>
        <div style={{ fontSize: 23, lineHeight: '30px' }}>{word}</div>
      </div>
    ) : <div key={side + kind} style={{ ...box, top: top + height / 2 - 15, fontSize: 22, lineHeight: '30px' }}>{share[kind]}% {kind === 'fiction' ? 'fiction' : 'true'}</div>;
  };

  return (
    <Frame ground={NIGHT} card={card}>
      <Art label={`Fiction went from ${before} to ${now} percent, and true stories from ${100 - before} to ${100 - now} percent.`}>
        <path d={flow('true')} fill={TEAL} />
        <path d={flow('fiction')} fill={CLAY} opacity={0.94} />
      </Art>
      <Heading>{title}</Heading>
      <p style={at(40, 190, 470, { fontSize: 24, color: MUTED })}>{text}</p>
      <p style={at(40, TOP - 40, 100, { color: MUTED })}>{year - 1}</p>
      <p style={at(400, TOP - 40, 100, { color: MUTED, textAlign: 'right' })}>{year}</p>
      {(['left', 'right'] as const).flatMap(side => (['fiction', 'true'] as const).map(kind => label(side, kind)))}
    </Frame>
  );
};

/* ── 5 Books of the year ── */
const BooksOfTheYear = (card: CardProps) => {
  const entries = (['fiction', 'true'] as const).flatMap(kind => (card.picks[kind] ? [{ kind, ...card.picks[kind]! }] : []));
  return (
    <Frame ground="#e5ab2c" ink="#1b1606" muted="#4a3a08" on="#1b1606" off="#b98a22" card={card}>
      <Heading top={64} size={53}>{entries.length === 1 ? 'Book' : 'Books'} of the year</Heading>
      {entries.map(({ kind, book, line }, i) => {
        const title = shortTitle(book.title);
        const longest = Math.max(...title.split(/\s+/).map(w => w.length));
        const coverSize = Math.max(14, Math.min(title.length > 40 ? 20 : title.length > 22 ? 26 : 34, Math.floor(232 / longest)));
        const titleSize = Math.min(title.length > 40 ? 23 : title.length > 22 ? 28 : 34, Math.floor(430 / longest));
        const top = entries.length === 1 ? 320 : 196 + i * 338;
        const color = kind === 'fiction' ? '#8f3f20' : '#22408a';
        const cover = (
          <span style={{
            position: 'absolute', left: 0, top: 0, width: 176, height: 256, boxSizing: 'border-box', padding: '20px 14px 18px 24px',
            background: color, borderRadius: 6, transform: `rotate(${kind === 'fiction' ? -3 : 3}deg)`, color: '#fff',
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden',
          }}>
            <span style={{ position: 'absolute', left: 0, top: 0, width: 9, height: 256, background: 'rgba(0,0,0,.22)' }} />
            <span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: coverSize, lineHeight: 1.08 }}>{title}</span>
            <span style={{ fontSize: 17, lineHeight: 1.2 }}>{book.author}</span>
          </span>
        );
        return (
          <div key={kind} style={at(40, top, 460, { height: 300 })}>
            {card.interactive ? (
              <button
                type="button" tabIndex={card.active ? 0 : -1} onClick={() => card.onOpenBook(book)} aria-label={`${book.title}, see details`}
                style={{ position: 'absolute', left: 0, top: 0, width: 176, height: 256, padding: 0, border: 0, background: 'none', font: 'inherit', textAlign: 'left', cursor: 'pointer' }}
              >{cover}</button>
            ) : cover}
            <div style={at(204, 6, 256)}>
              <div style={{ fontSize: 21, lineHeight: '28px', fontWeight: 600 }}>{kind === 'fiction' ? 'Fiction' : 'True story'}</div>
              <h3 style={{ fontFamily: SERIF, fontWeight: 900, fontSize: titleSize, lineHeight: 1.08, margin: '4px 0 10px' }}>{title}</h3>
              <p style={{ margin: 0, fontSize: 21, lineHeight: 1.32 }}>{line}</p>
              {card.interactive && (
                <a
                  href={goodreadsUrl(book)} target="_blank" rel="noopener noreferrer" tabIndex={card.active ? 0 : -1}
                  aria-label={`See ${book.title} on Goodreads`}
                  style={{ display: 'inline-block', padding: '12px 16px 12px 0', fontSize: 21, lineHeight: '28px', fontWeight: 700, color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 4 }}
                >See on Goodreads ↗</a>
              )}
            </div>
          </div>
        );
      })}
    </Frame>
  );
};

/* ── 6 What rose, what ebbed ── */
const SHORT_NAMES: Record<VibeGroup, string> = {
  escapist: 'Adventure', ideas: 'Ideas', nature: 'Nature', history: 'History', life: 'Life', current: 'The rest',
};

const Streams = (card: CardProps) => {
  const { rows, rose, ebbed } = card.tieUp.changes!;
  const { year } = card.tieUp;
  const sum = rows.reduce((total, r) => total + Math.max(r.before, r.now), 0);
  const scale = Math.min(6, 266 / sum);
  let y = 250;
  const drawn = rows.map(r => {
    const height = Math.max(r.before, r.now) * scale;
    const top = y;
    y += 54 + Math.max(height, 40);
    return { ...r, top, middle: top + 36 + height / 2, height: Math.max(height, 40) };
  });
  return (
    <Frame ground={NIGHT} card={card}>
      <Art label="Books in each stream, last year and this year">
        {drawn.map(r => {
          const a = Math.max(1, (r.before * scale) / 2), b = Math.max(1, (r.now * scale) / 2);
          const line = (sign: number): Point[] => [[104, r.middle + sign * a], [200, r.middle + sign * a], [340, r.middle + sign * b], [436, r.middle + sign * b]];
          return <path key={r.stream} d={band(line(-1), line(1))} fill={r.stream === rose || r.stream === ebbed ? card.colors[r.stream] : '#3a464f'} />;
        })}
      </Art>
      <Heading size={52}>
        {rose && <>{SHORT_NAMES[rose]} rose.<br /></>}{ebbed && <>{SHORT_NAMES[ebbed]} ebbed.</>}{!rose && !ebbed && <>Every stream<br />held steady.</>}
      </Heading>
      <p style={at(40, 206, 100, { fontSize: 20, color: MUTED })}>{year - 1}</p>
      <p style={at(400, 206, 100, { fontSize: 20, color: MUTED, textAlign: 'right' })}>{year}</p>
      {drawn.map(r => {
        const strong = r.stream === rose || r.stream === ebbed;
        const number: CSSProperties = { position: 'absolute', top: r.middle - r.top - 20, width: 60, fontFamily: SERIF, fontWeight: 900, fontSize: 34, lineHeight: '40px' };
        const content = (
          <>
            <span style={{ position: 'absolute', left: 104, top: 0, fontSize: 21, lineHeight: '30px', fontWeight: strong ? 700 : 400, color: strong ? INK : MUTED }}>{vibeLabels[r.stream]}</span>
            <span style={{ ...number, left: 40, color: MUTED }}>{r.before}</span>
            <span style={{ ...number, left: 440, textAlign: 'right', color: strong ? INK : MUTED }}>{r.now}</span>
          </>
        );
        const style = at(0, r.top, CARD_WIDTH, { height: r.height + 36, padding: 0, border: 0, background: 'none', font: 'inherit', textAlign: 'left' });
        return card.interactive && r.now > 0
          ? <button key={r.stream} type="button" tabIndex={card.active ? 0 : -1} onClick={() => card.onOpenStream(r.stream)} aria-label={`${vibeLabels[r.stream]}: ${r.before} books in ${year - 1}, ${r.now} in ${year}. See them in the Basin`} style={{ ...style, cursor: 'pointer' }}>{content}</button>
          : <div key={r.stream} style={style}>{content}</div>;
      })}
      <p style={at(40, 838, 400, { fontSize: 19, color: MUTED })}>{card.interactive ? 'Tap a stream to see its books.' : 'Books per stream. Some flow in several.'}</p>
    </Frame>
  );
};

/* ── 7 Archetype ── */
const BLURBS: Record<string, string> = {
  submariner: 'Diving where ideas and adventure merge.',
  keeper: 'Finding meaning where history meets lived experience.',
  kayaker: 'Drawn to adventure and the thrill of the unknown.',
  fisher: 'Casting lines into the deeper waters of life.',
  cartographer: 'Mapping the world through its stories.',
  engineer: 'Fascinated by how systems work.',
  diver: 'Drawn to the ocean, the land and the untamed.',
  explorer: 'No single current defines the journey.',
};
const COUNTS = ['', 'One year', 'Two years', 'Three years', 'Four years', 'Five years'];

const Archetype = (card: CardProps) => {
  const { current, years, turnedAt, previous } = card.tieUp.archetype!;
  // Spread the years over the visible part of the river, before it reaches the badge
  const shareOf = (i: number) => (years.length === 1 ? 0.3 : 0.065 + (i / (years.length - 1)) * 0.475);
  const turn = turnedAt === 0 ? 0 : (shareOf(turnedAt - 1) + shareOf(turnedAt)) / 2;
  const colors = card.colors;
  const [first, second = first] = current.topStreams;
  return (
    <Frame ground={NIGHT} card={card}>
      <Art label={previous ? `A river that changes colour in ${years[turnedAt].year}` : 'A river winding towards your archetype'}>
        <path d={windingStretch(turn, 1)} fill="none" stroke={colors[first]} strokeWidth="46" />
        <path d={windingStretch(turn, 1)} fill="none" stroke={colors[second]} strokeWidth="20" />
        {previous && <path d={windingStretch(0, turn)} fill="none" stroke={colors[previous.archetype.topStreams[0]]} strokeWidth="46" />}
        {years.map((y, i) => <circle key={y.year} cx={windingPoint(shareOf(i))[0]} cy={windingPoint(shareOf(i))[1]} r="7" fill="#fff" />)}
      </Art>
      <Heading>{previous ? <>Then the<br />river turned</> : <>Your river<br />runs true</>}</Heading>
      {years.map((y, i) => {
        const [x, py] = windingPoint(shareOf(i));
        const onBend = x > 425;
        return <span key={y.year} style={at(onBend ? Math.min(x + 32, 484) : Math.max(x - 30, 14), onBend ? py - 12 : py - 54, 60, { textAlign: onBend ? 'left' : 'center', fontSize: 19, lineHeight: '24px' })}>{y.year}</span>;
      })}
      {previous && (
        <>
          <ArchetypeBadge card={card} size={86} iconKey={previous.archetype.iconKey} streams={previous.archetype.topStreams} id="before" style={{ position: 'absolute', left: 40, top: 346 }} />
          <p style={at(138, 360, 270, { fontSize: 21, lineHeight: 1.25 })}>{COUNTS[previous.years]} a<br /><b>{previous.archetype.name.replace('The ', '')}</b></p>
        </>
      )}
      <ArchetypeBadge card={card} size={180} iconKey={current.iconKey} streams={current.topStreams} id="now" style={{ position: 'absolute', left: 180, top: 540 }} />
      <div style={at(40, 736, 460, { textAlign: 'center' })}>
        <div style={{ fontSize: 21, color: MUTED }}>{previous ? 'Now you’re' : 'You’re'}</div>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: current.name.length > 20 ? 34 : 44, lineHeight: 1.1 }}>{current.name}</div>
        <div style={{ fontSize: 21, lineHeight: 1.3, marginTop: 8, padding: '0 40px', color: '#c6d0d2' }}>{BLURBS[current.iconKey]}</div>
      </div>
    </Frame>
  );
};

/* ── 8 Share card ── */
const Summary = (card: CardProps) => {
  const { tieUp } = card;
  const { peak, isFlood } = tieUp.flood;
  const stats: { value: string; label: string; color?: string }[] = [
    { value: String(tieUp.books.length), label: `${tieUp.books.length === 1 ? 'book' : 'books'}${tieUp.soFar ? ' so far' : ''}`, color: TEAL },
    { value: String(tieUp.fiveStars), label: tieUp.fiveStars === 1 ? 'five-star read' : 'five-star reads', color: GOLD },
    { value: String(peak.books.length), label: `in ${MONTH_NAMES[peak.month]}${isFlood ? ', the flood' : ''}` },
  ];
  if (tieUp.fictionNow !== null) {
    stats.push(tieUp.fictionNow > 50
      ? { value: `${tieUp.fictionNow}%`, label: 'fiction' }
      : { value: `${100 - tieUp.fictionNow}%`, label: 'true stories' });
  }
  return (
    <Frame ground={DEEP} muted="#b9cccb" off="#33494b" card={card}>
      <Art>
        <g transform="translate(272 428) scale(.5)"><Hull /></g>
        <River card={card} xs={[-60, -10, 130, 270, 410, 550, 600]} tops={[630, 640, 690, 650, 700, 660, 650]} widths={[155, 150, 120, 150, 110, 140, 145]} />
        <g transform="translate(272 428) scale(.5)"><Rope /></g>
      </Art>
      <Heading top={56} size={58} style={{ color: '#f1f5f4' }}>{card.whose}<br />Tie-Up {tieUp.year}</Heading>
      {stats.map((s, i) => (
        <div key={s.label} style={at(40 + (i % 2) * 240, 208 + Math.floor(i / 2) * 130, 226)}>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 68, lineHeight: '68px', color: s.color ?? INK }}>{s.value}</div>
          <div style={{ fontSize: 21, lineHeight: 1.25, marginTop: 10, color: '#cfdedc' }}>{s.label}</div>
        </div>
      ))}
      {tieUp.archetype && (
        <>
          <ArchetypeBadge card={card} size={96} iconKey={tieUp.archetype.current.iconKey} streams={tieUp.archetype.current.topStreams} id="summary" style={{ position: 'absolute', left: 40, top: 478 }} />
          <div style={at(154, 490, 360)}>
            <div style={{ fontSize: 21, color: '#cfdedc' }}>Reader archetype</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: tieUp.archetype.current.name.length > 20 ? 29 : 36, lineHeight: 1.1 }}>{tieUp.archetype.current.name}</div>
          </div>
        </>
      )}
      <p style={at(40, 838, 400, { fontFamily: SERIF, fontWeight: 700, fontSize: 23, color: '#f1f5f4' })}>What did your river look like?</p>
    </Frame>
  );
};

/** The cards this reader's books can fill, in order. */
export function tieUpCards(tieUp: TieUp, picks: CardProps['picks']) {
  return [
    { id: 'cover', name: 'Cover', Card: Cover, show: true },
    { id: 'books', name: 'Books', Card: Books, show: true },
    { id: 'flood', name: 'The flood', Card: Flood, show: tieUp.flood.months.length > 1 },
    { id: 'crossover', name: 'Fiction and true stories', Card: Crossover, show: tieUp.crossover !== null },
    { id: 'books-of-the-year', name: 'Books of the year', Card: BooksOfTheYear, show: !!(picks.fiction || picks.true) },
    { id: 'streams', name: 'What rose and ebbed', Card: Streams, show: tieUp.changes !== null },
    { id: 'archetype', name: 'Archetype', Card: Archetype, show: tieUp.archetype !== null },
    { id: 'summary', name: 'Share card', Card: Summary, show: true },
  ].filter(c => c.show);
}

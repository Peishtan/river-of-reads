import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Share2 } from 'lucide-react';
import BookDetailSheet from '@/components/BookDetailSheet';
import { CARD_HEIGHT, CARD_WIDTH, CardProps, SITE, tieUpCards } from '@/components/tieup/cards';
import PicksDialog from '@/components/tieup/PicksDialog';
import ShareDialog from '@/components/tieup/ShareDialog';
import { useReadingData } from '@/contexts/ReadingDataContext';
import { useTieUpPicks } from '@/hooks/use-tie-up-picks';
import { parseIntParam } from '@/lib/libraryFilters';
import { BookKind, computeTieUp, MONTH_NAMES, tieUpSeason, tieUpYears, TieUpBook } from '@/lib/tieUp';

/** The reader whose books visitors see; the same id is in the database's public read policies */
const DEMO_OWNER = '929036ef-bf68-47c3-8a96-0ed8381a6104';
const GAP = 24;
const barButton = 'inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm transition-colors';

const TieUp = () => {
  const { data, isCustomData, riverColors, session, loading, booksLoaded } = useReadingData();
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [now] = useState(() => new Date());
  const years = useMemo(() => (isCustomData ? tieUpYears(data, now) : []), [data, isCustomData, now]);
  const year = parseIntParam(params.year ?? null, 1000, 9999) ?? years[0] ?? tieUpSeason(now) ?? now.getFullYear() - 1;
  const isDemo = !session || session.user.id === DEMO_OWNER;

  const tieUp = useMemo(() => (isCustomData ? computeTieUp(data, year, now) : null), [data, isCustomData, year, now]);
  const { picks: saved, save, canSave } = useTieUpPicks(year);
  const picks = useMemo(() => {
    const result: CardProps['picks'] = {};
    (['fiction', 'true'] as BookKind[]).forEach(kind => {
      const chosen = tieUp?.books.find(b => b.bookId && b.bookId === saved[kind]?.bookId);
      const book = chosen ?? tieUp?.suggestions[kind];
      if (!book) return;
      const stars = book.rating === 5 ? 'Five stars, read' : book.rating === 4 ? 'Four stars, read' : 'Read';
      result[kind] = { book, line: (chosen && saved[kind]?.note) || `${stars} in ${MONTH_NAMES[book.month]}.` };
    });
    return result;
  }, [tieUp, saved]);
  const cards = useMemo(() => (tieUp ? tieUpCards(tieUp, picks) : []), [tieUp, picks]);

  // The current card is in the URL, so coming back from the Basin returns to it
  const cardId = searchParams.get('card');
  const index = Math.max(0, cards.findIndex(c => c.id === cardId));
  const [book, setBook] = useState<TieUpBook | null>(null);
  const [sharing, setSharing] = useState(false);
  const [choosing, setChoosing] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const ready = !loading && booksLoaded && !!tieUp;
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const fit = () => setScale(Math.min(1, track.clientWidth / CARD_WIDTH, track.clientHeight / CARD_HEIGHT));
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(track);
    return () => observer.disconnect();
  }, [ready]);
  const step = CARD_WIDTH * scale + GAP;

  // Keep the same card in view when the size changes or the page opens on a later card
  const indexRef = useRef(index);
  indexRef.current = index;
  useLayoutEffect(() => {
    if (scale) trackRef.current?.scrollTo({ left: indexRef.current * step, behavior: 'instant' });
  }, [scale, step, year]);

  const show = useCallback((i: number) => {
    const next = new URLSearchParams(searchParams);
    if (i === 0) next.delete('card');
    else next.set('card', cards[i].id);
    setSearchParams(next, { replace: true });
  }, [cards, searchParams, setSearchParams]);

  const settle = useRef<number>();
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const i = Math.min(cards.length - 1, Math.max(0, Math.round((trackRef.current?.scrollLeft ?? 0) / step)));
      if (i !== indexRef.current) show(i);
    }, 80);
  };
  useEffect(() => () => window.clearTimeout(settle.current), []);

  const go = useCallback((i: number) => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    trackRef.current?.scrollTo({ left: i * step, behavior: still ? 'auto' : 'smooth' });
  }, [step]);

  const busy = !!book || sharing || choosing;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (busy || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight' && index < cards.length - 1) go(index + 1);
      else if (e.key === 'ArrowLeft' && index > 0) go(index - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [busy, cards.length, go, index]);

  useEffect(() => {
    const before = document.title;
    document.title = `Tie-Up ${year} · River of Reads`;
    return () => { document.title = before; };
  }, [year]);

  if (loading || !booksLoaded) {
    return <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">Loading...</div>;
  }
  if (!tieUp) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <h1 className="font-serif text-3xl font-black text-foreground">No books to tie up in {year}</h1>
        <Link to="/" className="text-primary underline underline-offset-4">Back to the river</Link>
      </div>
    );
  }

  const cardProps: Omit<CardProps, 'position' | 'interactive' | 'active' | 'onNext'> = {
    tieUp, colors: riverColors, picks,
    whose: isDemo ? 'Peishan’s' : 'My',
    onOpenBook: setBook,
    onOpenStream: stream => navigate(`/library?year=${year}&stream=${stream}`),
  };
  const current = cards[index];
  const ShareCard = current.Card;

  return (
    <div className="flex h-[100dvh] flex-col bg-[#080b0d] text-foreground">
      <h1 className="sr-only">{cardProps.whose} Tie-Up {year}</h1>
      <div className="flex shrink-0 items-center justify-between px-2 py-1">
        <Link to="/" className={`${barButton} text-muted-foreground hover:text-foreground`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />River
        </Link>
        {years.some(y => y !== year) && (
          <select
            aria-label="Year"
            value={year}
            onChange={e => navigate(`/tie-up/${e.target.value}`)}
            className="h-11 rounded-full bg-transparent px-2 text-base font-semibold text-foreground"
          >
            {[...new Set([year, ...years])].sort((a, b) => b - a).map(y => (
              <option key={y} value={y} className="bg-background">{y}</option>
            ))}
          </select>
        )}
        <div className="flex items-center">
          {canSave && current.id === 'books-of-the-year' && (
            <button type="button" aria-label="Choose books" onClick={() => setChoosing(true)} className={`${barButton} text-muted-foreground hover:text-foreground`}>
              <Pencil className="h-4 w-4" aria-hidden="true" /><span className="sm:hidden">Edit</span><span className="hidden sm:inline">Choose books</span>
            </button>
          )}
          <button type="button" onClick={() => setSharing(true)} className={`${barButton} font-semibold text-foreground hover:bg-white/10`}>
            <Share2 className="h-4 w-4" aria-hidden="true" />Share
          </button>
        </div>
      </div>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="relative flex min-h-0 flex-1 snap-x snap-mandatory items-center overflow-x-auto overflow-y-hidden overscroll-x-contain"
        style={{ scrollbarWidth: 'none', gap: GAP, paddingInline: `calc(50% - ${(CARD_WIDTH * scale) / 2}px)` }}
      >
        {cards.map(({ id, name, Card }, i) => {
          const active = i === index;
          return (
            <section
              key={`${year}-${id}`}
              aria-label={`${name}, card ${i + 1} of ${cards.length}`}
              aria-hidden={!active}
              onClick={active ? undefined : () => go(i)}
              className="shrink-0 snap-center overflow-hidden rounded-2xl transition-opacity duration-300 motion-reduce:transition-none"
              style={{ width: CARD_WIDTH * scale, height: CARD_HEIGHT * scale, opacity: active ? 1 : 0.45, cursor: active ? undefined : 'pointer' }}
            >
              <div style={{ width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${scale})`, transformOrigin: '0 0', pointerEvents: active ? undefined : 'none' }}>
                <Card {...cardProps} position={{ index: i, total: cards.length }} interactive active={active} onNext={() => go(active && i === cards.length - 1 ? 0 : i + 1)} />
              </div>
            </section>
          );
        })}
      </div>
      <div className="h-3 shrink-0" style={{ marginBottom: 'env(safe-area-inset-bottom)' }} />

      <BookDetailSheet book={book} open={!!book} onOpenChange={open => { if (!open) setBook(null); }} />
      {canSave && <PicksDialog open={choosing} onOpenChange={setChoosing} books={tieUp.books} picks={saved} onSave={save} />}
      <ShareDialog
        open={sharing}
        onOpenChange={setSharing}
        fileName={`tie-up-${year}-${current.id}.png`}
        link={isDemo ? `https://${SITE}/tie-up/${year}` : undefined}
        card={<ShareCard {...cardProps} position={{ index, total: cards.length }} interactive={false} active={false} onNext={() => {}} />}
      />
    </div>
  );
};

export default TieUp;

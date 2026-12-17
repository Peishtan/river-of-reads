import { useId, useMemo, useState } from 'react';
import { useReadingData } from '@/contexts/ReadingDataContext';
import { archetypeIcons } from '@/lib/archetypes';
import { getReaderArchetype } from '@/lib/readerArchetype';

const ReaderArchetype = () => {
  const { data: readingData, riverColors, loading, booksLoaded } = useReadingData();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const detailsId = useId();

  const result = useMemo(() => {
    if (!readingData || readingData.length === 0) return null;

    const archetype = getReaderArchetype(readingData.flatMap(month => month.books));
    if (!archetype) return null;

    const [first, second] = archetype.topStreams;
    const c1 = riverColors[first] || 'hsl(200, 40%, 50%)';
    const c2 = riverColors[second] || 'hsl(200, 30%, 40%)';
    const color1 = c1.startsWith('hsl') ? c1 : `hsl(${c1})`;
    const color2 = c2.startsWith('hsl') ? c2 : `hsl(${c2})`;

    return {
      name: archetype.name,
      description: archetype.description,
      context: archetype.context,
      icon: archetypeIcons[archetype.iconKey](color1, color2),
      color1,
      color2,
    };
  }, [readingData, riverColors]);

  if (loading || !booksLoaded || !result) return null;

  return (
    <div className="group relative flex flex-col items-center gap-2 mt-1 w-full">
      <button
        type="button"
        className="flex flex-col items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={`${result.name} — archetype details`}
        aria-expanded={detailsOpen}
        aria-describedby={detailsOpen ? detailsId : undefined}
        onMouseEnter={() => setDetailsOpen(true)}
        onMouseLeave={() => setDetailsOpen(false)}
        onFocus={() => setDetailsOpen(true)}
        onBlur={() => setDetailsOpen(false)}
        onClick={() => setDetailsOpen(true)}
        onKeyDown={event => { if (event.key === 'Escape') setDetailsOpen(false); }}
      >
      {/* Circle avatar with gradient border */}
      <div
        className="w-12 h-12 rounded-full p-[1.5px] flex-shrink-0"
        style={{
          background: `linear-gradient(135deg, ${result.color1}, ${result.color2})`,
        }}
      >
        <div className="w-full h-full rounded-full bg-background flex items-center justify-center p-0.5">
          {result.icon}
        </div>
      </div>
      {/* Archetype name — plain light text for readability */}
      <span
        className="text-sm font-serif font-bold tracking-wider uppercase text-foreground/90"
      >
        {result.name}
      </span>
      </button>
      {/* Hover tooltip */}
      {detailsOpen && <div id={detailsId} role="tooltip" className="absolute top-full mt-2 w-72 max-w-[calc(100vw-2rem)] pointer-events-none z-10">
        <div className="bg-card/95 backdrop-blur-sm border border-border rounded-md px-3 py-2 shadow-lg max-w-xs">
          <p className="text-[11px] text-muted-foreground leading-relaxed text-center">
            {result.description}
          </p>
          <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed text-center">{result.context}</p>
        </div>
      </div>}
    </div>
  );
};

export default ReaderArchetype;

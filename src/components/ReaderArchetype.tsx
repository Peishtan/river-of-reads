import { useMemo } from 'react';
import { useReadingData } from '@/contexts/ReadingDataContext';
import { archetypeIcons, findArchetype } from '@/lib/archetypes';

const ReaderArchetype = () => {
  const { data: readingData, riverColors } = useReadingData();

  const result = useMemo(() => {
    if (!readingData || readingData.length === 0) return null;

    const archetype = findArchetype(readingData.flatMap(month => month.books));
    if (!archetype) return null;

    const [first, second] = archetype.topStreams;
    const c1 = riverColors[first] || 'hsl(200, 40%, 50%)';
    const c2 = riverColors[second] || 'hsl(200, 30%, 40%)';
    const color1 = c1.startsWith('hsl') ? c1 : `hsl(${c1})`;
    const color2 = c2.startsWith('hsl') ? c2 : `hsl(${c2})`;

    return {
      name: archetype.name,
      description: archetype.description,
      icon: archetypeIcons[archetype.iconKey](color1, color2),
      color1,
      color2,
    };
  }, [readingData, riverColors]);

  if (!result) return null;

  return (
    <div className="group relative flex flex-col items-center gap-2 mt-1 w-full">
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
        className="text-sm font-serif font-bold tracking-wider uppercase cursor-default text-foreground/90"
      >
        {result.name}
      </span>
      {/* Hover tooltip */}
      <div className="absolute top-full mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
        <div className="bg-card/95 backdrop-blur-sm border border-border rounded-md px-3 py-2 shadow-lg max-w-xs">
          <p className="text-[11px] text-muted-foreground leading-relaxed text-center">
            {result.description}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReaderArchetype;

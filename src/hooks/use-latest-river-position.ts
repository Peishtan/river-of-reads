import { useLayoutEffect, useRef } from 'react';

/** Open at the latest years once; leave subsequent scrolling to the reader. */
export function useLatestRiverPosition(loading: boolean) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const opened = useRef(false);

  useLayoutEffect(() => {
    const viewport = scrollRef.current;
    if (loading || !viewport || opened.current) return;

    viewport.scrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    opened.current = true;
  }, [loading]);

  return scrollRef;
}
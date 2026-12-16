import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useLatestRiverPosition } from '@/hooks/use-latest-river-position';

function Timeline({ loading = false, filter = 'all' }) {
  const ref = useLatestRiverPosition(loading);
  return loading ? <p>Loading…</p> : <div ref={ref} data-testid="timeline">{filter}</div>;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function dimensions(scrollWidth: number, clientWidth: number) {
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
}

describe('latest river opening', () => {
  it('opens a long history at the right-hand end after loading', () => {
    dimensions(1232, 390);
    const view = render(<Timeline loading />);
    expect(screen.queryByTestId('timeline')).toBeNull();
    view.rerender(<Timeline />);
    expect(screen.getByTestId('timeline').scrollLeft).toBe(842);
  });

  it('does not pull the reader back after scrolling left and changing filters', () => {
    dimensions(1232, 390);
    const view = render(<Timeline />);
    const viewport = screen.getByTestId('timeline');
    viewport.scrollLeft = 120;
    view.rerender(<Timeline filter="fiction" />);
    expect(viewport.scrollLeft).toBe(120);
  });

  it('leaves a short history that fits the screen unscrolled', () => {
    dimensions(800, 800);
    render(<Timeline />);
    expect(screen.getByTestId('timeline').scrollLeft).toBe(0);
  });

  it('handles an empty timeline without a negative position', () => {
    dimensions(0, 390);
    render(<Timeline />);
    expect(screen.getByTestId('timeline').scrollLeft).toBe(0);
  });
});
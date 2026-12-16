import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { parseBookDate } from '@/lib/bookDate';

describe('parseBookDate', () => {
  const originalTZ = process.env.TZ;
  beforeAll(() => { process.env.TZ = 'America/Los_Angeles'; });
  afterAll(() => {
    if (originalTZ === undefined) delete process.env.TZ;
    else process.env.TZ = originalTZ;
  });

  it('keeps the 1st of a month in that month', () => {
    expect(new Date('2026-08-01').getMonth()).toBe(6); // the bug this guards against
    const d = parseBookDate('2026-08-01');
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 7, 1]);
  });

  it('keeps January 1 in its own year', () => {
    expect(parseBookDate('2026-01-01').getFullYear()).toBe(2026);
  });
});

import { useCallback, useEffect, useState } from 'react';
import { useReadingData } from '@/contexts/ReadingDataContext';
import { supabase } from '@/integrations/supabase/client';
import type { BookKind } from '@/lib/tieUp';

export interface SavedPick {
  bookId: string;
  note: string;
}
export type SavedPicks = Partial<Record<BookKind, SavedPick>>;

/** The reader's saved books of the year. If they can't be read, the Tie-Up falls back to suggestions. */
export function useTieUpPicks(year: number) {
  const { session } = useReadingData();
  const userId = session?.user.id;
  const [picks, setPicks] = useState<SavedPicks>({});
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    let stale = false;
    setPicks({});
    setAvailable(false);
    supabase.from('tie_up_picks').select('kind, book_id, note').eq('year', year).then(({ data, error }) => {
      if (stale || error || !data) return;
      setPicks(Object.fromEntries(data.map(p => [p.kind, { bookId: p.book_id, note: p.note ?? '' }])));
      setAvailable(true);
    });
    return () => { stale = true; };
  }, [year, userId]);

  const save = useCallback(async (next: SavedPicks) => {
    if (!userId) return;
    const kinds: BookKind[] = ['fiction', 'true'];
    const chosen = kinds.flatMap(kind => {
      const pick = next[kind];
      return pick ? [{ user_id: userId, year, kind, book_id: pick.bookId, note: pick.note.trim() || null }] : [];
    });
    const cleared = kinds.filter(kind => !next[kind]);
    if (chosen.length) {
      const { error } = await supabase.from('tie_up_picks').upsert(chosen, { onConflict: 'user_id,year,kind' });
      if (error) throw error;
    }
    if (cleared.length) {
      const { error } = await supabase.from('tie_up_picks').delete().eq('user_id', userId).eq('year', year).in('kind', cleared);
      if (error) throw error;
    }
    setPicks(next);
  }, [userId, year]);

  return { picks, save, canSave: available && !!userId };
}

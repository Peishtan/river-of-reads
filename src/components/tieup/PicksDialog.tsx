import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { SavedPicks } from '@/hooks/use-tie-up-picks';
import { BookKind, bookKind, TieUpBook } from '@/lib/tieUp';

const FIELDS: { kind: BookKind; label: string }[] = [
  { kind: 'fiction', label: 'Fiction' },
  { kind: 'true', label: 'True story' },
];
export const NOTE_LENGTH = 110;

const PicksDialog = ({ open, onOpenChange, books, picks, onSave }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  books: TieUpBook[];
  picks: SavedPicks;
  onSave: (picks: SavedPicks) => Promise<void>;
}) => {
  const [draft, setDraft] = useState<SavedPicks>(picks);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) setDraft(picks); }, [open, picks]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(draft);
      onOpenChange(false);
    } catch (err) {
      console.error('Could not save books of the year:', err);
      toast.error('Your picks weren’t saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Books of the year</DialogTitle>
          <DialogDescription>Leave one empty and we’ll suggest your top-rated book.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-6">
          {FIELDS.map(({ kind, label }) => {
            const options = books
              .filter(b => b.bookId && bookKind(b) === kind)
              .sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title));
            const pick = draft[kind];
            return (
              <fieldset key={kind} className="min-w-0 space-y-2">
                <label htmlFor={`pick-${kind}`} className="block text-sm font-semibold">{label}</label>
                <select
                  id={`pick-${kind}`}
                  value={pick?.bookId ?? ''}
                  onChange={e => setDraft({ ...draft, [kind]: e.target.value ? { bookId: e.target.value, note: '' } : undefined })}
                  className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
                >
                  <option value="">Suggest one for me</option>
                  {options.map(b => <option key={b.bookId} value={b.bookId}>{'★'.repeat(b.rating)} {b.title}</option>)}
                </select>
                {pick && (
                  <Input
                    aria-label={`Why this ${label.toLowerCase()}`}
                    placeholder="Why this one? (optional)"
                    maxLength={NOTE_LENGTH}
                    value={pick.note}
                    onChange={e => setDraft({ ...draft, [kind]: { ...pick, note: e.target.value } })}
                    className="h-11 text-base"
                  />
                )}
              </fieldset>
            );
          })}
          <Button type="submit" disabled={saving} className="h-11 w-full">{saving ? 'Saving…' : 'Save picks'}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PicksDialog;

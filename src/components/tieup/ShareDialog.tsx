import { ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Copy, Download, Link2, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { canCopyImage, canShareImage, copyImage, downloadImage, renderCard, shareImage } from '@/lib/shareImage';

/**
 * Makes the image as soon as it opens, so each button can act straight away.
 * Safari only allows sharing and copying right after a tap, not after a wait.
 */
const ShareDialog = ({ open, onOpenChange, card, fileName, link }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The card without its buttons and hints */
  card: ReactNode;
  fileName: string;
  /** Left out when other people wouldn't see the same Tie-Up there */
  link?: string;
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let stale = false;
    let url = '';
    setImage(null);
    setFailed(false);
    renderCard(cardRef.current!.firstElementChild as HTMLElement)
      .then(blob => {
        if (stale) return;
        url = URL.createObjectURL(blob);
        setImage({ file: new File([blob], fileName, { type: 'image/png' }), url });
      })
      .catch(err => {
        console.error('Could not make the Tie-Up image:', err);
        if (!stale) setFailed(true);
      });
    return () => {
      stale = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, fileName]);

  const run = async (action: () => Promise<void>, done: string | null, problem: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return; // the reader closed the share sheet
      console.warn(problem, err);
      toast.error(problem);
    }
  };

  const native = !!image && canShareImage(image.file);
  const copy = canCopyImage();

  return (
    <>
      {open && createPortal(
        <div ref={cardRef} aria-hidden="true" style={{ position: 'fixed', left: -10000, top: 0 }}>{card}</div>,
        document.body,
      )}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-serif">Share this card</DialogTitle>
            <DialogDescription>{failed ? 'The image couldn’t be made. Please try again.' : 'Sized for Stories.'}</DialogDescription>
          </DialogHeader>
          {!failed && (
            <div className="mx-auto aspect-[9/16] h-[min(46vh,420px)] overflow-hidden rounded-lg bg-muted ring-1 ring-border">
              {image
                ? <img src={image.url} alt="The card as it will be shared" className="h-full w-full" />
                : <p role="status" className="flex h-full items-center justify-center text-sm text-muted-foreground">Making the image…</p>}
            </div>
          )}
          <div className="grid gap-2">
            {native && (
              <Button className="h-11" onClick={() => run(() => shareImage(image.file), null, 'Sharing didn’t work. Try saving the image.')}>
                <Share2 className="mr-2 h-4 w-4" />Share
              </Button>
            )}
            {!native && copy && (
              <Button className="h-11" disabled={!image} onClick={() => run(() => copyImage(image!.file), 'Image copied', 'Copying didn’t work. Try downloading the image.')}>
                <Copy className="mr-2 h-4 w-4" />Copy image
              </Button>
            )}
            <Button variant={native || copy ? 'outline' : 'default'} className="h-11" disabled={!image} onClick={() => downloadImage(image!.file)}>
              <Download className="mr-2 h-4 w-4" />Download image
            </Button>
            {link && (
              <Button variant="ghost" className="h-11" onClick={() => run(() => navigator.clipboard.writeText(link), 'Link copied', 'Copying the link didn’t work.')}>
                <Link2 className="mr-2 h-4 w-4" />Copy link to the full Tie-Up
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ShareDialog;

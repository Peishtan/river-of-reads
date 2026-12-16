/** Turning a Tie-Up card into an image and handing it to the reader. */
import html2canvas from 'html2canvas';

/** Draws a 540 × 960 card as a 1080 × 1920 PNG, the size of an Instagram Story. */
export async function renderCard(element: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  // html2canvas finds text baselines with an inline image. Tailwind makes images blocks, which pushes text down.
  const inlineImages = document.createElement('style');
  inlineImages.textContent = 'body > div > img { display: inline !important; }';
  document.head.appendChild(inlineImages);
  let canvas: HTMLCanvasElement;
  try {
    canvas = await html2canvas(element, { scale: 2, logging: false, backgroundColor: null });
  } finally {
    inlineImages.remove();
  }
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('The browser could not make the image');
  return blob;
}

/** Whether this is a phone or tablet whose share sheet takes images. */
export function canShareImage(file: File) {
  return window.matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [file] });
}

export const canCopyImage = () => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;

/** Sends only the image: with text or a link added, some apps drop the picture. */
export const shareImage = (file: File) => navigator.share({ files: [file] });

export const copyImage = (blob: Blob) => navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);

export function downloadImage(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

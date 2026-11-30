export interface PixelArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Badge photo box is 30 × 36 mm; output at ~420 dpi so print stays sharp. */
export const PHOTO_ASPECT = 30 / 36;
const PHOTO_OUT = { width: 500, height: 600 };
/** Logos are printed at most 24 mm wide; 512 px is plenty and keeps PNG transparency. */
const LOGO_MAX_PX = 512;
/** Originals are scaled to this before cropping so the crop dialog stays responsive. */
const CROP_SOURCE_MAX_PX = 2000;

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load image'));
    img.src = src;
  });
}

function canvasFor(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

/** Scales an image down (never up) so its longest side is at most `maxPx`. */
async function fitWithin(src: string, maxPx: number, type: 'image/png' | 'image/jpeg'): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, maxPx / Math.max(img.naturalWidth, img.naturalHeight));
  const width = Math.round(img.naturalWidth * scale);
  const height = Math.round(img.naturalHeight * scale);
  const { canvas, ctx } = canvasFor(width, height);
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#fff'; // JPEG has no transparency
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL(type, 0.9);
}

export const prepareLogo = (src: string) => fitWithin(src, LOGO_MAX_PX, 'image/png');

export const prepareCropSource = (src: string) => fitWithin(src, CROP_SOURCE_MAX_PX, 'image/jpeg');

/** Cuts `area` (in source pixels) out of the image and returns a badge-sized JPEG. */
export async function cropPhoto(src: string, area: PixelArea): Promise<string> {
  const img = await loadImage(src);
  const { canvas, ctx } = canvasFor(PHOTO_OUT.width, PHOTO_OUT.height);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, PHOTO_OUT.width, PHOTO_OUT.height);
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, PHOTO_OUT.width, PHOTO_OUT.height);
  return canvas.toDataURL('image/jpeg', 0.88);
}

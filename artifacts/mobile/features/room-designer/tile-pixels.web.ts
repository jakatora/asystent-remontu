import { readPixels } from './mural-pixels';

// These thumbnails display in SVG, but the retailer does not enable CORS
// for canvas readback. Avoid issuing a failing WebGL request in browsers.
export async function readTilePixels(url: string) {
  if (url.startsWith('https://www.merkurymarket.pl/')) return Promise.reject(new Error('SVG only'));
  if (!url.startsWith('https://api.bricomarche.pl/')) return readPixels(url);
  // The gallery's non-CORS thumbnail response lacks Vary: Origin. Revalidate
  // with an explicit CORS request instead of reusing the opaque browser copy.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-cache',
      referrerPolicy: 'no-referrer',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Photo unavailable');
    const blob = await response.blob();
    if (blob.size > 4 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(blob.type))
      throw new Error('Unsupported thumbnail');
    const objectUrl = URL.createObjectURL(blob);
    try {
      return await readPixels(objectUrl);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } finally {
    clearTimeout(timer);
  }
}

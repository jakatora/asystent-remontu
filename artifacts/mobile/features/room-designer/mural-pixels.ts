import { decode } from 'jpeg-js';

export async function readPixels(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'image/jpeg' } });
    const limit = 4 * 1024 * 1024;
    if (!response.ok || Number(response.headers.get('content-length')) > limit)
      throw new Error('Photo unavailable');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > limit || bytes[0] !== 255 || bytes[1] !== 216) throw new Error('Unsupported photo');
    const image = decode(bytes, {
      useTArray: true,
      maxResolutionInMP: 5,
      maxMemoryUsageInMB: 96,
      formatAsRGBA: true,
    });
    const width = Math.min(768, image.width),
      height = Math.min(768, image.height);
    const data = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      const row = (image.height - 1 - Math.floor(((y + 0.5) * image.height) / height)) * image.width;
      for (let x = 0; x < width; x++) {
        const i = (row + Math.floor(((x + 0.5) * image.width) / width)) * 4,
          j = (y * width + x) * 4;
        data[j] = image.data[i];
        data[j + 1] = image.data[i + 1];
        data[j + 2] = image.data[i + 2];
        data[j + 3] = 255;
      }
    }
    return { data, width, height };
  } finally {
    clearTimeout(timeout);
  }
}

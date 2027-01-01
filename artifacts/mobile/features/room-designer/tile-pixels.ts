import { decode } from 'jpeg-js';
import type { Pixels } from './tile-photo';

// The shop galleries also contain PNG and WebP files. Bound the decode before
// transferring any bytes to JS. Only the temporary conversion belongs to us.
export async function readTilePixels(url: string): Promise<Pixels> {
  const [{ Image }, { ImageManipulator, SaveFormat }, { File, Paths }] = await Promise.all([
    import('expo-image'),
    import('expo-image-manipulator'),
    import('expo-file-system'),
  ]);
  const image = await Image.loadAsync(url, { maxWidth: 512, maxHeight: 512 });
  try {
    const context = ImageManipulator.manipulate(image);
    try {
      const rendered = await context.renderAsync();
      try {
        const { uri } = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.96 });
        const file = new File(uri);
        try {
          const { width, height, data } = decode(await file.bytes(), {
            useTArray: true,
            maxResolutionInMP: 2,
            maxMemoryUsageInMB: 48,
            formatAsRGBA: true,
          });
          const pixels = new Uint8Array(data.length);
          for (let y = 0; y < height; y++)
            pixels.set(data.subarray(y * width * 4, (y + 1) * width * 4), (height - y - 1) * width * 4);
          return { width, height, data: pixels };
        } finally {
          if (uri.startsWith(Paths.cache.uri) && file.exists) file.delete();
        }
      } finally {
        rendered.release();
      }
    } finally {
      context.release();
    }
  } finally {
    image.release();
  }
}

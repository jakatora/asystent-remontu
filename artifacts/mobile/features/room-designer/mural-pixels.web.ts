export async function readPixels(url: string) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.referrerPolicy = 'no-referrer';
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Timeout'));
      img.src = '';
    }, 12000);
    img.onload = () => {
      clearTimeout(timer);
      resolve();
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error('Photo unavailable'));
    };
    img.src = url;
  });
  const canvas = document.createElement('canvas');
  const width = (canvas.width = Math.min(img.naturalWidth, 1024)),
    height = (canvas.height = Math.min(img.naturalHeight, 1024));
  const ctx = canvas.getContext('2d')!;
  ctx.translate(0, height);
  ctx.scale(1, -1);
  ctx.drawImage(img, 0, 0, width, height);
  return { width, height, data: new Uint8Array(ctx.getImageData(0, 0, width, height).data.buffer) };
}

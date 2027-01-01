export function snapshotFileName(designName: string, mood: string): string {
  const safe = designName
    .toLowerCase()
    .replace(/[^a-z0-9ąćęłńóśźż]+/gi, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `konfigurator-3d-${safe || 'pokoj'}-${mood}.png`;
}

export function isPngDataUrl(value: string): boolean {
  return value.startsWith('data:image/png;base64,') && value.length > 32;
}

export function downloadDataUrl(dataUrl: string, fileName: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

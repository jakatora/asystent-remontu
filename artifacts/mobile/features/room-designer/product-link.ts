import type { Hit } from './products';
import type { Store } from './store-finishes';

// Same product paths accepted by the sitemap importer. No request is made to a pasted URL.
export const productPaths = {
  castorama: /^https:\/\/www\.castorama\.pl\/(?:departments\/)?([^/?#]+)\/(\d{8,14})_CAPL\.prd$/,
  leroymerlin: /^https:\/\/www\.leroymerlin\.pl\/produkty\/([^?#]+)-(\d{6,12})\.html$/,
  merkurymarket: /^https:\/\/www\.merkurymarket\.pl\/produkt\/([^/?#]+?)(?:,|%2C)(\d+)\.html$/i,
  bricomarche: /^https:\/\/www\.bricomarche\.pl\/([a-z0-9-]+)$/,
};

export function looksLikeLink(input: string): boolean {
  // A shopper can type "EAN:" before pasting the digits. Keep the search
  // open while they type and still reject unrelated URL schemes.
  if (/^(?:(?:ean|gtin)(?:-?13)?|sku|kod|nr|numer):[\s\d]*(?:\s+[a-zé ]+)?$/i.test(input.trim())) return false;
  return /^(?:[a-z][a-z0-9+.-]*:|www\.|\/\/|\S+\.pl\/)/i.test(input.trim());
}

export function parseProductLink(input: string): Hit | undefined {
  const clean = input.trim().split(/[?#]/, 1)[0].replace(/\/$/, '');
  if (clean.length > 750 || /[\s\\<>@"']/.test(clean)) return;
  const parts = clean.match(/^(?:https:\/\/)?(?:www\.)?([a-z]+)\.pl(\/.+)$/i);
  if (!parts) return;
  const store = parts[1].toLowerCase() as Store;
  if (!Object.prototype.hasOwnProperty.call(productPaths, store)) return;
  const url = 'https://www.' + store + '.pl' + parts[2];
  const match = url.match(productPaths[store]);
  if (!match || (store === 'bricomarche' && !match[1].includes('-'))) return;
  let path: string;
  try {
    path = decodeURIComponent(parts[2]);
  } catch {
    return;
  }
  if (/[\x00-\x1f\\@<>"?#%]/.test(path) || path.split('/').some(s => s === '.' || s === '..')) return;
  const title = decodeURIComponent(match[1]).split('/').pop()!.replace(/[-_+]+/g, ' ').trim();
  if (!title) return;
  return { store, url, sku: match[2] ?? match[1], name: title[0].toLocaleUpperCase('pl-PL') + title.slice(1) };
}

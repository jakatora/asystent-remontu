// Public category cards provide explicit per-piece prices and sizes for linked variants.
// Do not use reference prices, strike-through prices, related products or shipping sizes.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as pause } from 'node:timers/promises';

const root = 'https://www.merkurymarket.pl/dywany/';
export const pageUrl = (n) => root + (n === 1 ? '' : 'page,' + n + ',filtry.html');
function number(s) {
  return Number(s?.replace(',', '.'));
}
const sku = (url) =>
  url?.match(/^https:\/\/www\.merkurymarket\.pl\/produkt\/dywan-[^/?#]+,(\d{1,10})\.html$/)?.[1];
const clean = (s) =>
  s
    ?.replace(/<[^<>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const attr = (tag, name) => tag?.match(new RegExp('\\s' + name + '="([^"]*)"', 'i'))?.[1];

export function readRugPage(html) {
  const cards = [],
    groups = html.split(/<div class="jq-produkt sklep-produkt slider-images /).slice(1);
  const pages = Math.max(
    1,
    ...Array.from(html.matchAll(/href="\/dywany\/page,(\d+),filtry\.html"/g), (m) => Number(m[1]))
  );
  for (const block of groups) {
    const header = block.match(/<a class="title jq-title"[^>]+>([^<>]+)<\/a>/);
    const name = clean(header?.[1]);
    const url = attr(header?.[0], 'href'),
      id = sku(url);
    if (
      !id ||
      !/^dywan\s/i.test(name) ||
      attr(header[0], 'title') !== header[1] ||
      !block.includes('data-compare-offer="' + id + '"')
    )
      continue;
    const line = clean(block.match(/<span class="price jq-price [^"]*">([^<>]+)<\/span>/)?.[1]);
    const cost = number(line?.replaceAll(' ', '').match(/^(\d+(?:[,.]\d{1,2})?)zł\/szt\.?$/i)?.[1]);
    const buy =
      block.includes('rel="dodajDoKoszyka,' + id + ',') && block.includes('data-link="' + url + '"');
    const variants = [];
    for (const a of block.matchAll(
      /<a href="([^"]+)" class="rozmiary_info_link"[^>]*>([\s\S]{1,950}?)<\/a>/g
    )) {
      const child = sku(a[1]);
      if (!child) continue;
      const v = clean(a[2])?.match(
        /^(\d+(?:[,.]\d{1,3})?)\s*[/x×]\s*(\d+(?:[,.]\d{1,3})?)\s*m\s*-\s*([\d ,.]+)\s*zł\s*\/\s*szt\.?$/i
      );
      if (!v) continue;
      const [w, d, value] = v.slice(1).map((s) => number(s.replaceAll(' ', '')));
      if (!(value > 0 && value < 100000 && w >= 0.2 && d >= 0.2 && w <= 10 && d <= 10)) continue;
      variants.push({
        sku: child,
        url: a[1],
        widthCm: Math.round(w * 1000) / 10,
        depthCm: Math.round(d * 1000) / 10,
        value,
        colour: attr(a[2], 'alt'),
      });
    }
    cards.push({
      sku: id,
      url,
      name,
      buy,
      value: buy && cost > 0 && cost < 100000 ? cost : undefined,
      variants,
    });
  }
  return { pages, cards, count: groups.length };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [dir, end] = process.argv.slice(2);
  if (!dir) throw Error('Provide a directory for the data');
  mkdirSync(dir, { recursive: true });
  let last = 1;
  for (let page = 1; page <= last; page++) {
    const file = join(dir, page + '.json'),
      source = pageUrl(page);
    if (existsSync(file)) {
      if (page === 1) last = JSON.parse(readFileSync(file, 'utf8')).pages;
      continue;
    }
    if (end && page > Number(end)) break;
    if (page > 1) await pause(1700);
    const res = await fetch(source, { redirect: 'error', signal: AbortSignal.timeout(45000) });
    if (!res.ok) throw Error('Stop HTTP ' + res.status + ' on ' + source);
    const data = readRugPage(await res.text());
    if (!data.count || data.pages > 500 || (!data.cards.length && page === 1))
      throw Error('Check listing ' + source);
    if (page === 1) last = data.pages;
    writeFileSync(
      file,
      JSON.stringify({ ...data, page, source, date: new Date().toISOString().slice(0, 10) }),
      { flag: 'wx' }
    );
    console.log(
      page,
      last,
      data.count,
      data.cards.length,
      data.cards.filter((t) => t.buy && t.value).length,
      data.cards.reduce((s, t) => s + t.variants.length, 0)
    );
  }
}

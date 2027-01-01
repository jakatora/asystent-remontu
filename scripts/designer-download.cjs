const fs = require('node:fs');
const { pipeline } = require('node:stream/promises');
const { Readable } = require('node:stream');
const { setTimeout: pause } = require('node:timers/promises');
// Download only published XML product indexes. Always use a new directory per snapshot.
const out = process.argv[2];
if (!out) throw Error('node scripts/designer-download.cjs <snapshot-dir>');
fs.mkdirSync(out, { recursive: true });
process.chdir(out);
const data = [
  ['https://www.leroymerlin.pl/sitemap-index.xml', 'leroymerlin'],
  ['https://www.merkurymarket.pl/sitemap.xml', 'merkurymarket'],
  ['https://www.castorama.pl/static/customsitemapindex.xml', 'castorama'],
];
(async () => {
  for (const [file, shop] of data) {
    let root;
    try {
      const res = await fetch(file, { signal: AbortSignal.timeout(60000) });
      if (!res.ok) throw Error(String(res.status));
      root = await res.text();
    } catch (error) {
      console.error(shop, error.message);
      process.exitCode = 1;
      continue;
    }
    const urls = [
      ...root.matchAll(
        /<loc>(https:\/\/www\.[^<]+?\/(?:static\/)?sitemap(?:-produkty|-sklepkatalogproduktow_|_products)\d+\.xml)<\/loc>/g
      ),
    ]
      .map((m) => m[1])
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    if (!urls.length) {
      console.error(shop, 'No product maps');
      process.exitCode = 1;
      continue;
    }
    fs.mkdirSync(shop, { recursive: true });
    for (const [i, url] of urls.entries()) {
      if (new URL(url).hostname !== 'www.' + shop + '.pl') throw Error('wrong host');
      const path = shop + '/' + (i + 1) + '.xml';
      if (fs.existsSync(path)) continue;
      await pause(1250);
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
        if (!r.ok) {
          process.exitCode = 1;
          console.log(shop, i + 1, r.status);
          if ([429, 401, 403].includes(r.status)) break;
          continue;
        }
        await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(path + '.tmp'));
        const size = fs.statSync(path + '.tmp').size;
        if (
          size < 200 ||
          !fs
            .readFileSync(path + '.tmp', 'utf8')
            .trimEnd()
            .endsWith('</urlset>')
        )
          throw Error('Invalid map');
        fs.renameSync(path + '.tmp', path);
        console.log(shop, i + 1, size);
      } catch (e) {
        process.exitCode = 1;
        console.log(shop, i + 1, e.message);
      }
    }
  }
})();

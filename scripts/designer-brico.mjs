// source: https://www.bricomarche.pl/plytki-i-gresy/gresy/gres-szkliwiony
// Selected product cards checked on 2027-01-01. The JSON maps each product URL to its title.
// Keep this curated set separate from a complete retailer-provided XML feed.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const records = JSON.parse(readFileSync(new URL('./designer-brico.json', import.meta.url), 'utf8'));
const dir = join(process.argv[2], 'bricomarche');
mkdirSync(dir, { recursive: true });
const xml = Object.entries(records).map(([url, name]) => {
  if (!/^https:\/\/www\.bricomarche\.pl\/gres-[a-z0-9-]+$/.test(url) || !name.startsWith('Gres ') || name.includes('<'))
    throw Error('Invalid card');
  return (
    '<url><loc>' +
    url +
    '</loc><image:image><image:title>' +
    name.replaceAll('&', '&amp;') +
    '</image:title></image:image></url>'
  );
});
writeFileSync(
  join(dir, '0.xml'),
  '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' + xml.join('\n') + '</urlset>',
  { flag: 'wx' }
);
console.log(xml.length + ' Bricomarché product references');

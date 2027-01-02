// Public delivery list of this SKU only. Pickup points can precede more city
// tariffs, and some items have no pickup points at all.
export function deliveryLines(html, text) {
  const block = html.match(/<ul>\s*Transporty:\s*<\/ul>([\s\S]{1,25000}?)<\/div>/i)?.[1];
  if (!block || /<(?:ul|div)\b/i.test(block)) return [];
  return Array.from(block.matchAll(/<li>([^<>]+)<\/li>/gi), (m) => text(m[1])).filter(
    (line) => line && !/^Odbiór osobisty:/i.test(line)
  );
}

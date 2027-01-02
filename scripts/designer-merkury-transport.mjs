// Public delivery list of this SKU only. Pickup points can precede more city
// tariffs, and some items have no pickup points at all.
export function deliveryLines(html, text) {
  const block = html.match(/<ul>\s*Transporty:\s*<\/ul>([\s\S]{1,25000}?)<\/div>/i)?.[1];
  if (!block || /<(?:ul|div)\b/i.test(block)) return [];
  return Array.from(block.matchAll(/<li>([^<>]+)<\/li>/gi), (m) => text(m[1])).filter(
    (line) => line && !/^Odbiór osobisty:/i.test(line)
  );
}

// The caller has already checked the canonical product URL. Capture just the
// primary checkout, seller's dispatch estimate and single shipping box.
export function marketTapObservation(html, product) {
  return marketCheckout(html, product, 'szt');
}
export function marketWorktopObservation(html, product) {
  if (!/^Blat /i.test(product.name)) return;
  return marketCheckout(html, product, 'szt', true);
}
export function marketCabinetObservation(html, product) {
  if (!/^Szafka /i.test(product.name)) return;
  return marketCheckout(html, product, 'szt', true);
}
export function marketSinkObservation(html, product) {
  if (!/^Zlew(?:ozmywak)? /i.test(product.name)) return;
  return marketCheckout(html, product, product.price?.endsWith(' / kpl') ? 'kpl' : 'szt');
}
function marketCheckout(html, product, saleUnit, allowUnquoted = false) {
  const { sku, url, name, article, price, observed, currentTotal, cart, disabled, delivery, offers } =
    product;
  if (
    !/^\d+$/.test(sku) ||
    !url?.endsWith(',' + sku + '.html') ||
    !article ||
    !/^[0-9]+,\d\d ZŁ \/ (?:szt|kpl)$/.test(price) ||
    !price.endsWith(' / ' + saleUnit) ||
    !Number.isFinite(Date.parse(observed))
  )
    return;
  const codes = [...html.matchAll(/<span class="value js-kod">\s*(\d+)\s*<\/span>/gi)];
  const stock = [...html.matchAll(/<span class="value [^"]*js-dostepnosc"[^>]*>\s*([^<>]+)<\/span>/gi)];
  const times = [...html.matchAll(/<span class="value js-czas"[^>]*>\s*([^<]*)/gi)];
  if (codes.length !== 1 || codes[0][1] !== article || stock.length !== 1 || times.length > 1) return;
  const status = stock[0][1].trim();
  const base = {
    sku,
    sourceUrl: url,
    title: '# ' + name,
    article: 'Kod produktu: ' + article,
    price,
    status: 'Dostępność: ' + status,
    fetchedAt: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }).format(new Date(observed)),
  };
  if (status === 'chwilowo niedostępny' && !cart && !currentTotal && !times.length && !delivery?.length)
    return base;
  if (
    !cart ||
    disabled ||
    !Array.isArray(delivery) ||
    offers?.[0]?.[0] !== '1' ||
    !['1 ' + saleUnit, '1 op. = 1 ' + saleUnit].includes(offers[0][1]?.replace(/\.$/, '')) ||
    !/^\d+,\d\d$/.test(currentTotal) ||
    !html.includes('rel="dodajDoKoszyka,' + sku + ',')
  )
    return;
  const buttons = [
    ...html.matchAll(/<button\b([^>]*\bclass="[^"]*\bbtn-koszyk\b[^"]*"[^>]*)>\s*do koszyka\s*<\/button>/gi),
  ].filter(
    (m) =>
      m[1].includes('rel="dodajDoKoszyka,' + sku + ',') &&
      !/disabled|aria-disabled|display\s*:\s*none/i.test(m[1])
  );
  if (buttons.length !== 1) return;
  const normal = delivery.filter((l) => l.startsWith('Transport kurierem'));
  const large = delivery.filter((l) => l.startsWith('Kurier wielkogabarytowy'));
  const regional =
    !normal.length &&
    !large.length &&
    delivery.includes('na terenie miasta: Kraków, powyżej 2000 zł dostawa GRATIS! - 45 zł') &&
    delivery.includes('na terenie woj. małopolskiego - 99 zł');
  const unquoted =
    allowUnquoted &&
    !delivery.length &&
    /<li>Odbiór osobisty:/i.test(html) &&
    !/dostawa na terenie Polski|na terenie miasta:|na terenie woj\./i.test(html);
  if (normal.length > 1 || (!normal.length && large.length !== 1 && !regional && !unquoted)) return;
  const result = {
    ...base,
    cart: '[Button: do koszyka]',
    total: currentTotal + ' ZŁ',
    time: times.length ? 'Czas realizacji: ' + times[0][1].trim() : null,
    shipping: regional || unquoted ? null : '* ' + (normal[0] ?? large[0]),
    ...(unquoted ? { unquoted: true } : {}),
    ...(regional ? { regional: true } : {}),
  };
  const boxes = [...html.matchAll(/<div class="opakowanie">\s*([\s\S]{1,640}?)<\/div>/gi)];
  if (boxes.length === 1 && /<a href="#tab4">\s*Opakowania \(1\)\s*<\/a>/i.test(html)) {
    const lines = boxes[0][1]
      .split(/<br\s*\/?>/i)
      .map((l) => l.trim())
      .filter(Boolean);
    result.parcel = { sku, sourceUrl: url, lines };
  }
  return result;
}

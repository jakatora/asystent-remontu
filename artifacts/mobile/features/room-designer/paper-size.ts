// Sizes in a title are suggestions, never a confirmed sale unit or order of axes.
export function isMuralName(name: string) {
  const text = name
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return (
    /(?:^|[^a-z])(?:fototapet[aey]|foto[- ]tapet[ay]|tapeta\b.*\bmural(?:ami|e|owa)?\b)(?![a-z])/.test(
      text
    ) &&
    !/wklejonymi,? (?:duzymi )?muralami/.test(text) &&
    !/\b(?:naklejk[aie]|naklejek|plakat|toalety|raclette|klej|probka|zestaw narzedzi|walek|narzedzia|listwa|podklad|grunt|usuwania|akcesoria|aplikator|szpachelka|noz)\b/.test(
      text
    )
  );
}
const cm = (n: string, unit?: string) =>
  Math.round(
    Number(n.replace(',', '.')) * (unit?.toLowerCase() === 'm' ? 1000 : unit?.toLowerCase() === 'mm' ? 1 : 10)
  ) / 10;
export function paperSize(name: string, mode: 'mural' | 'roll') {
  const text = name
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d)\s+na\s+(?=\d)/g, '$1x');
  if (
    /(?:karton|opakowan|wymiary paczki|zestaw|probka|\d+\s*(?:szt|rolki)|\d\s*[-–x×/]\s*\d+(?:[.,]\d+)?\s*[-–x×/]\s*\d)/i.test(
      text
    )
  )
    return;
  if (
    /(?:\d\s*(?:inch|cale|cali|ft|feet|yd|['"′″])|\d\s*(?:mm|cm|m)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*(?:mm|cm|m)?\s*[x×]\s*\d)/i.test(
      text
    )
  )
    return;
  const pairs = [
    ...text.matchAll(
      /(?:^|[^\d.,/-])(szer(?:okosc)?|wys(?:okosc)?|s|w|h)?[.:]?\s*(\d+(?:[,.]\d+)?)\s*(mm|cm|m)?\s*[x×]\s*(szer(?:okosc)?|wys(?:okosc)?|s|w|h)?[.:]?\s*(\d+(?:[,.]\d+)?)\s*(mm|cm|m)?(?=$|[\s,;)\]_-])/gi
    ),
  ];
  if (pairs.length !== 1) return;
  const [, a, n, u, b, m, v] = pairs[0];
  let width = cm(n, u ?? v),
    height = cm(m, v ?? u);
  if (!!a !== !!b || /\d\s*(?:w|h|s)\s*$/i.test(text)) return;
  if (a && b) {
    if (/^(?:wys|w|h)/.test(a) && /^s/.test(b)) [width, height] = [height, width];
    else if (!/^s/.test(a) || !/^(?:wys|w|h)/.test(b)) return;
  }
  if (mode === 'roll') {
    if (!u && !v) return;
    if (width >= 700 && height <= 200 && !a && !b) [width, height] = [height, width];
    if (width < 15 || width > 200 || height < 700 || height > 10000) return;
  } else if (width < 15 || height < 15 || width > 2000 || height > 1000) return;
  return { widthCm: width, heightCm: height, assumed: !u && !v };
}

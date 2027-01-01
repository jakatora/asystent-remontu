export type RugShape = 'rectangle' | 'round' | 'oval';
export type RugInfo = {
  shape?: RugShape;
  pileMm?: number;
  suggested?: true;
  antiSlip?: boolean;
  ean?: string;
};
export function rugShape(text: string): RugShape | undefined {
  if (/okr[aą]g|koło|\bround\b|średnica|[øØ]/i.test(text)) return 'round';
  if (/owal|oval/i.test(text)) return 'oval';
  if (/prostok[aą]t|kwadrat/i.test(text)) return 'rectangle';
}
export function rugSizeHint(name: string, metersSlash = false) {
  if (
    /(?:karton|opakowan|wymiary paczki|zestaw|komplet|\d+\s*szt|\d\s*[-–x×/]\s*\d+(?:[.,]\d+)?\s*[-–x×/]\s*\d)/i.test(
      name
    )
  )
    return;
  const size = [
    ...name.matchAll(
      /(?:^|[^\d.,/-])(\d+(?:[,.]\d+)?)\s*([x×/])\s*(\d+(?:[,.]\d+)?)\s*(cm|mm|m)?(?=$|[\s,;)])/gi
    ),
  ];
  const scale = (unit?: string) => (unit === 'mm' ? 0.1 : unit === 'm' ? 100 : 1);
  const cm = (n: string, m: number) => Math.round(Number(n.replace(',', '.')) * m * 10) / 10;
  let w: number, d: number;
  if (size.length === 1) {
    const [, a, sep, b, unit] = size[0];
    if (sep === '/' && (!metersSlash || (!unit && ![a, b].some((s) => /[,.]/.test(s))))) return;
    const factor = scale(unit?.toLowerCase() ?? (sep === '/' ? 'm' : undefined));
    w = cm(a, factor);
    d = cm(b, factor);
  } else {
    const circle = name.match(/(?:[øØ]|śr\.?|średnica)\s*(\d+(?:[,.]\d+)?)\s*(cm|mm|m)\b/i);
    if (size.length || !circle) return;
    w = d = cm(circle[1], scale(circle[2].toLowerCase()));
  }
  if (w >= 20 && d >= 20 && w <= 1200 && d <= 1200) return { widthCm: w, depthCm: d };
}

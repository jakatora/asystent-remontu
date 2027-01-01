// An incomplete title is never a measured model. Only suggest the two axes
// for products with a conventional face or footprint, after user confirmation.
export function pairDimensions(kind: string, title: string) {
  const face = ['mirror', 'radiator', 'wall-radiator', 'towel-radiator'].includes(kind);
  if (!face && !['bathtub', 'rug'].includes(kind)) return;
  if (
    /\b(opakowani\w*|paczka|karton|zestaw\w*|komplet\w*|szt|materac\w*)\b|\d\s*(?:[–—/+-]|\bdo\b)\s*\d|[+±]/i.test(
      title
    )
  )
    return;
  if ((title.match(/\d\s*(?:mm|cm|m)?\s*[x×]\s*(?=\d)/gi) ?? []).length !== 1) return;
  const found =
    /(?:^|[^\d.,×x/–-])(\d+(?:[.,]\d+)?)\s*(mm|cm|m)?\s*[x×]\s*(\d+(?:[.,]\d+)?)\s*(mm|cm|m)\b/i.exec(title);
  if (!found || (found[2] && found[2].toLowerCase() !== found[4].toLowerCase())) return;
  // Do not mistake packages, adjustable ranges or extra axes for a single face.
  const rest = title.slice(0, found.index) + ' ' + title.slice(found.index + found[0].length);
  if (/\d\s*(?:mm|cm|m)\b|^\s*[x×]\s*\d|\d\s*[/–—-]\s*$/i.test(rest)) return;
  const scale = found[4].toLowerCase() === 'mm' ? 10 : found[4].toLowerCase() === 'm' ? 10000 : 100;
  const sizes = [found[1], found[3]].map((n) => Math.round(Number(n.replace(',', '.')) * scale) / 100);
  if (sizes.some((n) => n < 5 || n > 600)) return;
  return {
    sizes,
    axis: face ? 2 : 1,
    remaining: kind === 'rug' ? 'grubość (wysokość)' : face ? 'głębokość' : 'wysokość',
  };
}

export function pairOptions(pair: NonNullable<ReturnType<typeof pairDimensions>>, fields: string[]) {
  const { axis, sizes } = pair;
  if (fields[0]?.trim() && fields[axis]?.trim()) return [];
  const axisName = axis === 2 ? 'wys.' : 'gł.';
  const matches = (value: string, n: number) =>
    !value?.trim() || Number(value.trim().replace(',', '.')) === n;
  return (sizes[0] === sizes[1] ? [0] : [0, 1]).flatMap((i) => {
    const width = sizes[i],
      second = sizes[1 - i];
    if (!matches(fields[0], width) || !matches(fields[axis], second)) return [];
    return [
      {
        width,
        second,
        reverse: !!i,
        label: i === 0 ? 'Szer. × ' + axisName : (axis === 2 ? 'Wys.' : 'Gł.') + ' × szer.',
      },
    ];
  });
}

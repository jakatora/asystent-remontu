// EAN-13 in its normal reading direction. Only use a catalog EAN, never
// guess from a shop's internal reference. Keep 11 and 7 quiet modules.
const odd = [
  '0001101',
  '0011001',
  '0010011',
  '0111101',
  '0100011',
  '0110001',
  '0101111',
  '0111011',
  '0110111',
  '0001011',
];
const parity = [
  'LLLLLL',
  'LLGLGG',
  'LLGGLG',
  'LLGGGL',
  'LGLLGG',
  'LGGLLG',
  'LGGGLL',
  'LGLGLG',
  'LGLGGL',
  'LGGLGL',
];
const right = odd.map((bits) => bits.replace(/[01]/g, (b) => (b === '1' ? '0' : '1')));
const even = right.map((bits) => Array.from(bits).reverse().join(''));

export function validGtin(code?: string): code is string {
  if (!code || !/^(?:\d{8}|\d{12,14})$/.test(code) || /^0+$/.test(code)) return false;
  let sum = 0;
  for (let i = code.length - 1, weight = 1; i >= 0; i--, weight = 4 - weight) sum += Number(code[i]) * weight;
  return sum % 10 === 0;
}

export function barcodeSvg(ean?: string) {
  if (!validGtin(ean) || ean.length !== 13) return '';
  const digits = Array.from(ean, Number);
  const left = digits
    .slice(1, 7)
    .map((n, i) => (parity[digits[0]][i] === 'L' ? odd : even)[n])
    .join('');
  const bits =
    '101' +
    left +
    '01010' +
    digits
      .slice(7)
      .map((n) => right[n])
      .join('') +
    '101';
  let path = '';
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === '0') continue;
    const h = i < 3 || i >= 92 || (i >= 45 && i < 50) ? 69 : 64;
    path += 'M' + (11 + i) + ' 0h1v' + h + 'h-1Z';
  }
  return (
    '<svg class="barcode" aria-hidden="true" viewBox="0 0 113 69" xmlns="http://www.w3.org/2000/svg"><rect width="113" height="69" fill="white"/><path fill="black" d="' +
    path +
    '"/></svg>'
  );
}

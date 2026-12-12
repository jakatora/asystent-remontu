/** Values are in currency units, unlike the retailer API's integer grosze. */
export function formatCurrency(amount: number | null | undefined, currency = 'PLN', locale = 'pl-PL'): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—';
  return new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
}

export function formatCurrencyShort(amount: number | null | undefined, currency = 'zł'): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '—';
  if (Math.abs(amount) >= 1000) {
    const thousands = new Intl.NumberFormat('pl-PL', {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(amount / 1000);
    return `${thousands} tys. ${currency}`;
  }
  return `${Math.round(amount)} ${currency}`;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

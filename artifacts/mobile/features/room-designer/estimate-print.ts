import { barcodeSvg } from './product-barcode';
import { estimateFacts } from './purchase-report';
import {
  categoryLabel,
  formatPln,
  formatPlNumber,
  unitFor,
  type CostCategory,
  type CostLine,
  type RoomCostEstimate,
} from './room-cost';

export function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const qty = (line: CostLine) =>
  formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2) +
  ' ' +
  unitFor(line.quantity, line.unit);
type Facts = ReturnType<typeof estimateFacts>;

export function estimateLine(line: CostLine) {
  const f = estimateFacts(line);
  const total = line.owned
    ? ' · 0,00 zł'
    : line.missing
      ? ' · Brak ceny'
      : ' × ' + formatPln(line.unitPricePLN) + ' = ' + formatPln(line.totalPLN);
  const first = '- ' + line.name + ': ' + qty(line) + total + (f.store ? ' · ' + f.store : '');
  if (line.owned) return [first];
  return [
    first,
    [f.code, f.date].filter(Boolean).join(' · '),
    f.contents,
    f.history,
    f.warning,
    f.link,
  ].filter((s): s is string => !!s);
}

function detail(f: Facts, shopping: boolean) {
  const barcode = shopping ? barcodeSvg(f.ean) : '';
  const meta = [shopping ? '' : f.store, f.code, f.date].filter(Boolean).join(' · ');
  const info = (text?: string, kind = '') => {
    if (!text) return '';
    // Keep an amount and its unit on the same line on narrow displays.
    const readable = text
      .replace(/(\d) (zł|m²|szt\.|opak\.)/g, '$1\u00a0$2')
      .replace('Cena z ', 'Cena\u00a0z\u00a0');
    return '<small class="' + kind + '">' + escapeHtml(readable) + '</small>';
  };
  return (
    info(meta) +
    info(f.contents) +
    info(f.history, f.lower ? 'down' : 'up') +
    info(f.warning, 'warning') +
    (f.link
      ? '<a target="_blank" rel="noopener noreferrer" href="' + escapeHtml(f.link) + '">Karta produktu</a>'
      : '') +
    (barcode ? '<span class="code">' + barcode + '<span>' + escapeHtml(f.ean!) + '</span></span>' : '')
  );
}

const value = (l: CostLine) =>
  l.missing ? '<strong class="warning">Brak ceny</strong>' : formatPln(l.totalPLN);
function subtotal(lines: CostLine[], amount: number) {
  const missing = lines.filter((l) => l.missing).length;
  return missing === lines.length ? 'Brak ceny' : (missing ? 'wyceniono ' : '') + formatPln(amount);
}

function table(lines: CostLine[], facts: Map<CostLine, Facts>) {
  const rows = lines
    .map(
      (l) => `<tr>
    <td><b>${escapeHtml(l.name)}</b>${l.owned ? '' : detail(facts.get(l)!, false)}</td>
    <td data-label="Ilość">${escapeHtml(qty(l))}</td>
    <td data-label="Cena jedn.">${l.missing || l.owned ? '—' : formatPln(l.unitPricePLN)}</td>
    <td data-label="Wartość">${value(l)}</td></tr>`
    )
    .join('');
  return (
    '<table><colgroup><col class="pozycja"><col class="ilosc"><col class="cena"><col class="wartosc"></colgroup><thead><tr><th>Pozycja</th><th>Ilość</th><th>Cena jedn.</th><th>Wartość</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>'
  );
}

// This is a snapshot of one design before any orders, marks or delivery.
// It must not be presented as the shared, adjusted "Zakupy z pokoi" basket.
function groupShopping(lines: readonly CostLine[], facts: Map<CostLine, Facts>) {
  const groups = new Map<string, CostLine[]>();
  for (const line of lines) {
    if (line.owned || line.category === 'robocizna' || line.quantity <= 0) continue;
    const f = facts.get(line)!;
    const key = f.retired ? 'Do zamiany' : f.shop;
    const rows = groups.get(key) ?? [];
    rows.push(line);
    groups.set(key, rows);
  }
  const last = (name: string) => (name === 'Do zamiany' ? 2 : name === 'Bez wybranego sklepu' ? 1 : 0);
  return [...groups].sort(([a], [b]) => last(a) - last(b) || a.localeCompare(b, 'pl'));
}

function checklist(lines: readonly CostLine[], facts: Map<CostLine, Facts>) {
  const groups = groupShopping(lines, facts);
  if (!groups.length) return '<p>W kosztorysie nie ma produktów do kupienia.</p>';
  return groups
    .map(([name, group]) => {
      const cents = group.reduce((sum, l) => sum + Math.round(l.totalPLN * 100), 0);
      const rows = group
        .map((l) => {
          const f = facts.get(l)!;
          const price = !l.missing && l.quantity !== 1 ? ' × ' + formatPln(l.unitPricePLN) : '';
          const product = (f.retired && f.store ? f.store + ' · ' : '') + l.name;
          return `<article>
        <label><input type="checkbox"><b>${escapeHtml(product)}</b></label>
        <div class="sum"><span>${escapeHtml(qty(l))}${price}</span><b>${value(l)}</b></div>
        <div class="item">${detail(f, true)}</div></article>`;
        })
        .join('');
      return '<h2>' + escapeHtml(name) + ' · ' + subtotal(group, cents / 100) + '</h2>' + rows;
    })
    .join('');
}

export function reportAmount(cost: RoomCostEstimate, productsOnly = false) {
  const relevant = cost.lines.filter(
    (l) => !l.owned && l.quantity > 0 && (!productsOnly || l.category !== 'robocizna')
  );
  return relevant.length && relevant.every((l) => l.missing)
    ? 'Brak wyceny'
    : formatPln(productsOnly ? cost.materialsTotalPLN : cost.totalPLN);
}

function summary(cost: RoomCostEstimate, shopping: boolean) {
  const missing = cost.lines.filter((l) => l.missing && (!shopping || l.category !== 'robocizna')).length;
  const label = missing ? 'Suma częściowa' : 'Razem';
  const amount = reportAmount(cost, shopping);
  const labor = !shopping && cost.includeLabor;
  const detail = labor
    ? 'Produkty ' +
      reportAmount(cost, true) +
      ' · robocizna ' +
      formatPln(cost.laborTotalPLN) +
      ' · bez dostawy'
    : 'Bez dostawy i robocizny';
  return `<div class="budget"><div class="sum"><b>${label}:</b> <strong>${amount}</strong></div>
    <small>${detail}</small>
    ${missing ? '<small class="warning">Pominięto pozycje bez ceny · ' + missing + '</small>' : ''}
  </div>`;
}

export function printReport(cost: RoomCostEstimate, order: readonly CostCategory[]) {
  const facts = new Map(cost.lines.map((l) => [l, estimateFacts(l)]));
  const sections = order
    .map((category) => {
      const rows = cost.lines.filter((l) => l.category === category);
      if (!rows.length) return '';
      return (
        '<h2>' +
        categoryLabel(category) +
        ' · ' +
        subtotal(rows, cost.byCategory[category]) +
        '</h2>' +
        table(rows, facts)
      );
    })
    .join('');
  return { sections, budget: summary(cost, false), shopping: shopContent(cost, facts) };
}

function shopContent(cost: RoomCostEstimate, facts: Map<CostLine, Facts>) {
  const warning = cost.lines.some((l) => !l.owned && !l.missing && facts.get(l)?.retired)
    ? '<p class="warning">W kwocie pozostają ceny wycofanych ofert. Wybierz zamienniki w projekcie.</p>'
    : '';
  return (
    summary(cost, true) +
    warning +
    '<p class="caption">Produkty z kosztorysu jednego pokoju. Dostawę i pozostałe zakupy sprawdzisz w „Zakupach z pokoi”.</p>' +
    '<p class="caption no-print">Odhaczenia dotyczą tylko tej kopii. Kwoty pozostają bez zmian.</p>' +
    checklist(cost.lines, facts)
  );
}

export function printShoppingOnly(cost: RoomCostEstimate, name: string) {
  const facts = new Map(cost.lines.map((l) => [l, estimateFacts(l)]));
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Lista do sklepu · ${escapeHtml(name)}</title><style>${reportStyles}</style></head>
  <body><div class="toolbar no-print"><button onclick="window.print()">Drukuj / PDF</button></div>
  <main class="list-view"><h1>Lista do sklepu</h1><p class="caption">${escapeHtml(name)}</p>
  ${shopContent(cost, facts)}
  <p class="caption">Ceny i dostępność potwierdź przed zakupem.</p></main></body></html>`;
}

export function shopListText(cost: RoomCostEstimate, name: string) {
  const facts = new Map(cost.lines.map((l) => [l, estimateFacts(l)]));
  const result = ['Lista do sklepu · ' + name, 'Kosztorys jednego pokoju bez dostawy i robocizny.'];
  for (const [label, rows] of groupShopping(cost.lines, facts)) {
    const cents = rows.reduce((sum, l) => sum + Math.round(l.totalPLN * 100), 0);
    result.push('', label + ' · ' + subtotal(rows, cents / 100));
    for (const l of rows) result.push(...estimateLine(l));
  }
  const missing = cost.lines.filter((l) => l.missing && l.category !== 'robocizna').length;
  result.push('', (missing ? 'Suma częściowa' : 'Razem') + ' · ' + reportAmount(cost, true));
  if (missing) result.push('Bez ceny · ' + missing + ' poz.');
  result.push('Ceny i dostępność potwierdź przed zakupem.');
  return result.join('\n');
}

export const printTools = `
  <input type="radio" name="mode" id="estimate" class="mode no-print" checked>
  <input type="radio" name="mode" id="shopping" class="mode no-print">
  <div class="toolbar no-print">
    <div><label for="estimate">Kosztorys</label><label for="shopping">Do sklepu</label></div>
    <button onclick="window.print()">Drukuj / PDF</button>
  </div>`;

export const reportStyles = `
  @page{size:A4;margin:13mm}
  *{box-sizing:border-box}
  body{font:15px/1.45 Arial,sans-serif;color:#14243a;margin:0 auto;padding:24px;max-width:960px;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
  h1{font-size:25px;line-height:1.2;margin:0 0 6px}
  h2{font-size:17px;margin:24px 0 6px;break-after:avoid}
  p{margin:8px 0}
  .caption,small{font-size:14px;color:#42546b;line-height:1.4}
  .budget{border:1px solid #b9c9d6;border-left:4px solid #c2410c;border-radius:10px;padding:12px 16px;margin:16px 0 10px;break-inside:avoid}
  .sum{display:flex;align-items:baseline;justify-content:space-between;gap:4px 12px;flex-wrap:wrap}
  .budget strong{font-size:23px}
  .sum b,.sum strong,.total span{white-space:nowrap}
  .budget b{font-size:16px}
  img{display:block;width:100%;height:auto;max-height:360px;object-fit:contain;border-radius:12px;margin:14px 0}
  table{width:100%;border-collapse:collapse;table-layout:fixed;margin-bottom:16px}
  col.pozycja{width:46%} col.ilosc,col.cena,col.wartosc{width:18%}
  th,td{font-size:14px;text-align:right;padding:9px 5px;vertical-align:top;border-bottom:1px solid #d6dee6}
  th:first-child,td:first-child{text-align:left;padding-left:0}
  th{color:#42546b;background:#f5f7fa}
  td:last-child{font-weight:bold}
  small{display:block;margin-top:3px}
  .warning,.up{color:#99380f;font-weight:bold}
  .down{color:#15633d;font-weight:bold}
  a{display:inline-block;color:#9a3412;font-size:14px;margin-top:5px;text-underline-offset:2px}
  article,tr{break-inside:avoid;page-break-inside:avoid}
  article{padding:14px 0;border-bottom:1px solid #d6dee6}
  article label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
  article input{width:21px;height:21px;flex-shrink:0;margin:0;accent-color:#13673f}
  article input:checked + b{text-decoration:line-through;color:#4b6170}
  article .sum{margin:4px 0 0 31px}.item{margin-left:31px}
  .code{display:block;width:226px;max-width:100%;margin:10px 0 3px;font:14px monospace;letter-spacing:3px;text-align:center}
  .barcode{display:block;width:100%;height:auto;margin-bottom:3px}
  .mode{position:absolute;width:1px;height:1px;opacity:0}
  .toolbar,.toolbar div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center}
  .toolbar{margin-bottom:20px}
  .toolbar div{border-radius:11px;padding:3px;background:#edf1f5;gap:0}
  .toolbar label,button{cursor:pointer;border:0;border-radius:8px;font:bold 14px Arial,sans-serif;background:transparent;padding:12px 15px}
  .toolbar button{color:white;background:#b63e0b;min-height:44px}
  #estimate:checked~.toolbar [for=estimate],#shopping:checked~.toolbar [for=shopping]{background:#162b43;color:white}
  #estimate:focus-visible~.toolbar [for=estimate],#shopping:focus-visible~.toolbar [for=shopping]{outline:3px solid #ed691b;outline-offset:1px}
  #estimate:checked~.list-view,#shopping:checked~.cost-view{display:none}
  .total{display:flex;gap:4px 12px;flex-wrap:wrap;justify-content:space-between;font-size:18px;font-weight:700;margin:16px 0 6px}
  .usage{font-size:14px;line-height:1.55;break-inside:avoid}
  @media screen and (max-width:640px){
    body{padding:16px}
    h1{font-size:22px}
    h2{font-size:16px;text-wrap:balance}
    small,article label b,td b,.caption{text-wrap:pretty}
    .budget{padding:10px 12px}
    .budget strong{font-size:20px}
    table,tbody,tr,td{display:block;width:100%}
    colgroup,thead{display:none}
    tr{border-bottom:1px solid #d6dee6;padding:10px 0}
    td{border:0;padding:2px 0}
    td:first-child{margin-bottom:4px}
    td:not(:first-child){display:flex;justify-content:space-between;gap:10px}
    td:not(:first-child)::before{content:attr(data-label);font-weight:normal;color:#42546b}
    a{padding:6px 0}
    .toolbar label,.toolbar button{padding:12px}
  }
  @media screen and (max-width:360px){
    .toolbar button,.toolbar div{width:100%}
    .toolbar label{flex:1;text-align:center}
  }
  @media print{
    body{padding:0;font-size:13px}
    h1{font-size:20px}h2{font-size:15px;margin-top:14px}
    small,.caption,td,th,a,.usage{font-size:12px}
    th,td,article{padding:6px 3px}
    .budget{margin:10px 0 6px;padding:8px 12px}
    .budget strong{font-size:18px}
    .code{width:39mm;font-size:11px;letter-spacing:2px;margin:4px 0 0}
    article{display:grid;grid-template-columns: minmax(0,1fr) 246px;column-gap:12px;padding:7px 0}
    article .sum{margin:0;align-items:flex-start}
    article input{width:17px;height:17px}
    article .item{grid-column:1/-1;margin-left:27px}
    article small,article a{display:inline-block;margin:2px 14px 0 0}
    article .up,article .down{display:block}
    .list-view h2{border-bottom:1px solid #718096;padding-bottom:5px;margin-bottom:0}
    svg,input{print-color-adjust:exact;-webkit-print-color-adjust:exact}
    img{max-height:230px}
    thead{break-after:avoid}
    a{margin-top:2px}
  }
  @media print{button,.no-print{display:none !important}}
`;

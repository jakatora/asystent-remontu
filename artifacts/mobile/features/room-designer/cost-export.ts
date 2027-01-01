import { categoryLabel, estimateRoomCost, formatPln, formatPlNumber, type CostCategory } from './room-cost';
import type { RoomDesign } from '@/types/room-designer';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

export function buildRoomCostSummary(design: RoomDesign): string {
  const cost = estimateRoomCost(design);
  const lines = [
    `Kosztorys: ${design.name}`,
    `Wymiary: ${formatPlNumber(design.lengthM)} × ${formatPlNumber(design.widthM)} × ${formatPlNumber(design.heightM)} m`,
    `Suma: ${formatPln(cost.totalPLN)}`,
    '',
  ];
  for (const category of ORDER) {
    const rows = cost.lines.filter((line) => line.category === category && (line.totalPLN > 0 || line.note.includes('mam już')));
    if (rows.length === 0) continue;
    lines.push(`${categoryLabel(category)}: ${formatPln(cost.byCategory[category])}`);
    for (const line of rows) {
      const unit = line.unit === 'worek' && line.quantity !== 1 ? 'worków' : line.unit;
      lines.push(`- ${line.name}: ${formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)} ${unit} × ${formatPln(line.unitPricePLN)} = ${formatPln(line.totalPLN)}`);
    }
  }
  lines.push('', 'Ceny orientacyjne. Sprawdź aktualną cenę w sklepie przed zakupem.');
  return lines.join('\n');
}

export function buildRoomCostHtml(design: RoomDesign, imageUri?: string | null): string {
  const cost = estimateRoomCost(design);
  const sections = ORDER.map((category) => {
    const rows = cost.lines.filter((line) => line.category === category && (line.totalPLN > 0 || line.note.includes('mam już')));
    if (rows.length === 0) return '';
    const body = rows.map((line) => {
      const unit = line.unit === 'worek' && line.quantity !== 1 ? 'worków' : line.unit;
      return `<tr><td>${escapeHtml(line.name)}</td><td>${formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)} ${escapeHtml(unit)}</td><td>${formatPln(line.unitPricePLN)}</td><td>${formatPln(line.totalPLN)}</td></tr>`;
    }).join('');
    return `<h2>${categoryLabel(category)} · ${formatPln(cost.byCategory[category])}</h2><table><colgroup><col class="pozycja"><col class="ilosc"><col class="cena"><col class="wartosc"></colgroup><thead><tr><th>Pozycja</th><th>Ilość</th><th>Cena jedn.</th><th>Wartość</th></tr></thead><tbody>${body}</tbody></table>`;
  }).join('');
  const image = imageUri ? `<img src="${imageUri}" alt="Widok pomieszczenia" />` : '';
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>Kosztorys ${escapeHtml(design.name)}</title><style>
    body{font-family:Arial,sans-serif;color:#0f172a;margin:24px;max-width:960px}
    img{display:block;width:100%;height:auto;border-radius:12px;margin:12px 0}
    table{width:100%;border-collapse:collapse;margin-bottom:16px;table-layout:fixed}
    col.pozycja{width:46%} col.ilosc,col.cena,col.wartosc{width:18%}
    th:nth-child(1),td:nth-child(1){width:46%}
    th:nth-child(2),td:nth-child(2),th:nth-child(3),td:nth-child(3),th:nth-child(4),td:nth-child(4){width:18%}
    th,td{border-bottom:1px solid #e2e8f0;text-align:left;padding:6px 4px;font-size:14px}
    h1{font-size:24px} h2{font-size:16px;margin:18px 0 6px}
    .total{font-size:20px;font-weight:700;margin-top:16px}
    button{background:#f97316;color:white;border:0;border-radius:8px;padding:10px 14px;font-size:15px}
    @media print{button,.no-print{display:none !important}}
  </style></head><body>
    <button class="no-print" onclick="window.print()">Drukuj / PDF</button>
    <h1>Kosztorys pomieszczenia</h1>
    <p>${escapeHtml(design.name)} · ${formatPlNumber(design.lengthM)} × ${formatPlNumber(design.widthM)} × ${formatPlNumber(design.heightM)} m</p>
    ${image}
    ${sections}
    <p class="total">Razem: ${formatPln(cost.totalPLN)}</p>
    <p>Ceny orientacyjne. Sprawdź aktualną cenę w sklepie przed zakupem.</p>
  </body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function shoppingLinesFromCost(design: RoomDesign): Array<{
  materialId: string;
  name: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  notes: string;
}> {
  const cost = estimateRoomCost(design);
  const seen = new Set<string>();
  const rows = [];
  for (const line of cost.lines) {
    if (line.totalPLN <= 0) continue;
    const materialId = line.id.startsWith('supply-') ? line.id : `designer-cost-${line.editableKey}`;
    if (seen.has(materialId)) continue;
    seen.add(materialId);
    rows.push({
      materialId,
      name: line.name,
      quantity: line.quantity,
      unit: line.unit,
      estimatedPrice: line.totalPLN,
      notes: line.note,
    });
  }
  return rows;
}

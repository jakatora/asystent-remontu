import { estimateRoomCost, formatPln, formatPlNumber } from './room-cost';
import type { RoomDesign } from '@/types/room-designer';

export function buildRoomCostSummary(design: RoomDesign): string {
  const cost = estimateRoomCost(design);
  const lines = [
    `Kosztorys: ${design.name}`,
    `Wymiary: ${formatPlNumber(design.lengthM)} × ${formatPlNumber(design.widthM)} × ${formatPlNumber(design.heightM)} m`,
    `Suma: ${formatPln(cost.totalPLN)}`,
    '',
  ];
  for (const line of cost.lines.filter((entry) => entry.totalPLN > 0 || entry.note.includes('mam już'))) {
    const unit = line.unit === 'worek' && line.quantity !== 1 ? 'worków' : line.unit;
    lines.push(`${line.name}: ${formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)} ${unit} · ${formatPln(line.totalPLN)}`);
  }
  lines.push('', 'Ceny orientacyjne. Sprawdź aktualną cenę w sklepie przed zakupem.');
  return lines.join('\n');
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

import { worktopNotes } from './worktops';
import {muralLayout,muralNote} from './mural-layout';
import { tubNotes } from './tub-profile';
import {
  categoryLabel,
  estimateRoomCost,
  formatPln,
  formatPlNumber,
  unitFor,
  type CostCategory,
  type CostLine,
} from './room-cost';
import { openingProduct, openingFit, sizeLabel, sizeCm, swingConflicts, passageConflicts } from './opening-products';
import { mixerNotes } from './bath-tap-fit';
import { showerNotes } from './shower-trays';
import { sinkNotes } from './sink-layout';
import { basinDetails } from './basin';

function basinNotes(design:RoomDesign){
  return design.items.flatMap(item=>{
    const info=basinDetails(item);
    if(!info)return [];
    return [[item.model?.name,info.title,info.line,info.role!=='standing'&&item.mountM==null?'Przykładowa wysokość montażu':undefined,info.note].filter(Boolean).join(' · ')];
  });
}
import { kitchenNotes } from './kitchen-elevation';
import { productName } from './supplies';
import { stores } from './store-finishes';
import { sellerFor } from './cartons';
import { mountLines } from './wall-mount';
import { WALL_IDS,WALL_LABELS_PL,resolveWallSurface } from './walls';
import { parseProductLink } from './product-link';
import { FINISH_CATALOG, resolveWallMaterial } from './finish-catalog';
import { tiledSides, zoneSettings, zoneArea, zonePaint, zoneFits } from './wall-zones';
import { cutPlan, cutDrawing, cutNotes, panelCaption, rectangleLabel, layoutLabel, type CutSurface } from './tile-cuts';
import { wallDrawing, drawingSvg } from './wall-drawing';
import type { RoomDesign } from '@/types/room-designer';

const ORDER: CostCategory[] = ['podloga', 'sciany', 'wykonczenie', 'wyposazenie', 'instalacje', 'robocizna'];

function muralNotes(d:RoomDesign){
  return WALL_IDS.flatMap(side=>{
    const m=d.murals?.[side];
    if(!m)return [];
    const l=muralLayout(d,side,m);
    const x={start:'od lewej',center:'środek',end:'od prawej'}[m.horizontal];
    const y={start:'od podłogi',center:'środek',end:'od sufitu'}[m.vertical];
    const finish=resolveWallMaterial(d,side)?.wallFinish??resolveWallSurface(d,side).finish;
    const cm=(n:number)=>String(Math.round(n*1000)/10).replace('.',',');
    const parts=[m.good.name,muralNote(d,side,m),
      'Patrząc na ścianę · '+x+' / '+y+' · poza wzorem '+formatPlNumber(l.gap,2)+' m² · odpad '+formatPlNumber((l.cut+l.holes)/(l.w*l.h)*100,1)+'%',
      'Lewy dolny róg po docięciu · '+cm(l.frame.left)+' cm od lewej i '+cm(l.frame.bottom)+' cm od podłogi.',
      m.subtractPaint&&finish==='paint'?'Odliczono powierzchnię wzoru od malowania.':'Bez odliczenia podłoża.'];
    const draw=(p:typeof l.frame,fill:string)=>'<rect x="'+p.left+'" y="'+(l.height-p.top)+'" width="'+(p.right-p.left)+'" height="'+(p.top-p.bottom)+'" fill="'+fill+'" stroke="#334155" stroke-width=".015"/>';
    const diagram='<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Zasięg fototapety i otwory" viewBox="0 0 '+l.width+' '+l.height+'">'+draw({left:0,bottom:0,right:l.width,top:l.height},'#F7F1E8')+draw(l.frame,'#7AA598')+l.openings.map(o=>draw(o,o.kind==='door'?'#FBF3DB':'#C4E8FF')).join('')+'</svg>';
    return [{parts,diagram}];
  });
}

function wallNotes(design: RoomDesign) {
  const cm = (n: number) => String(Math.round(n * 1000) / 10).replace('.', ',');
  return tiledSides(design, 'all').flatMap((w) => {
    const z = zoneSettings(design, w);
    if (z.bottomM === 0 && (z.topM ?? design.heightM) >= design.heightM && z.startM == null && zoneFits(design, w, z))
      return [];
    const product = resolveWallMaterial(design, w);
    const paint = zonePaint(design, z.paintId);
    const net = zoneArea(design, w);
    const range = cm(z.bottomM) + '–' + cm(z.topM ?? design.heightM) + ' cm od podłogi';
    const width =
      z.startM == null
        ? 'cała szerokość'
        : cm(z.startM) +
          '–' +
          cm(z.endM!) +
          ' cm ' +
          (w === 'north' || w === 'south' ? 'od lewej' : 'od góry') +
          ' na najdłuższym odcinku planu';
    const drawing = wallDrawing(design, w, z);
    const lines = [
      range + ' · ' + width,
      formatPlNumber(net.tiles) + ' m² — ' + (product?.namePl ?? 'Płytki'),
      net.paint > 1e-8 ? formatPlNumber(net.paint) + ' m² — ' + (paint?.namePl ?? 'Farba do wyboru') : '',
      zoneFits(design, w, z) ? '' : 'Zakres przycięty do ściany, sprawdź wymiary',
    ].filter(Boolean);
    return [{ drawing, lines }];
  });
}

function joineryNotes(design:RoomDesign){
  return design.openings.flatMap(o=>{
    const p=openingProduct(o.shopKey,o.kind);
    if(!p && !o.swing)return [];
    const direction=o.kind==='door'&&o.swing&&o.hinges?
      (o.hinges==='left'?'lewe':'prawe')+' · '+(o.swing==='in'?'do środka':'na zewnątrz'):'';
    const problem=swingConflicts(design,o).length?'Sprawdź meble w zasięgu drzwi.':
      passageConflicts(design,o).length?'Sprawdź przejście przed drzwiami.':'';
    const start=o.wall==='north'||o.wall==='south'?'od lewej':'od góry planu';
    return [[
      (o.kind==='door'?'Drzwi':'Okno')+' · '+WALL_LABELS_PL[o.wall]+' · otwór '+sizeLabel(o.widthM*1000,o.heightM*1000),
      [sizeCm(o.offsetM*1000)+' cm '+start,o.kind==='window'?'parapet '+sizeCm(o.sillM*1000)+' cm':'',direction].filter(Boolean).join(' · '),
      p?p.name+' · produkt '+sizeLabel(p.widthMm,p.heightMm):'',
      p?.openingWidth&&p.openingHeight?'Minimalny otwór '+sizeLabel(p.openingWidth,p.openingHeight):'',
      openingFit(o,p)?.note??'',problem
    ].filter(Boolean)];
  });
}

function mountingNotes(d:RoomDesign){
 const rows=mountLines(d);
 return rows.length?['Montaż na ścianach · patrząc od strony pokoju',...rows.flatMap(r=>[r.wall+' · '+r.name,r.details,...(r.error?[r.error]:[])])]:[];
}
function printMounts(d:RoomDesign){
 const [heading,...lines]=mountingNotes(d);
 return heading?'<h2>'+escapeHtml(heading)+'</h2><p style="overflow-wrap:anywhere">'+lines.map(escapeHtml).join('<br>')+'</p>':'';
}
function printJoinery(d:RoomDesign){
  const sections=joineryNotes(d);
  return sections.length?'<h2>Drzwi i okna</h2>'+sections.map(([first,...lines])=>
    '<section class="tile-sheet"><strong>'+escapeHtml(first)+'</strong><p>'+
    lines.map(escapeHtml).join('<br>')+'</p></section>').join(''):'';
}
function savedLayouts(d: RoomDesign) {
  const sides: CutSurface[] = [];
  if (d.floorTileGrid) sides.push('floor');
  if (d.wallTileGrid) sides.push(...tiledSides(d, 'all'));
  return sides.flatMap(side => {
    const plan = cutPlan(d,side);
    if (!plan) return [];
    return [{plan, title:'Układ płytek · '+plan.label, lines:[
      plan.product.namePl, rectangleLabel(plan.width,plan.height)+' · '+layoutLabel(d,side), ...cutNotes(plan)
    ]}];
  });
}

function printLayouts(d:RoomDesign) {
  return savedLayouts(d).map(({plan,title,lines})=>{
    const charts = plan.panels.map(panel=>{
      const drawing = cutDrawing(panel);
      return '<div class="tile-chart"><svg viewBox="'+drawing.viewBox+'" xmlns="http://www.w3.org/2000/svg">'+
        drawing.paths.map(p=>'<path d="'+p.d+'" fill="'+p.fill+'" stroke="#475569" stroke-width="'+drawing.stroke+'"/>').join('')+
        '</svg><p>'+escapeHtml(panelCaption(panel))+'</p></div>';
    }).join('');
    return '<section class="tile-sheet"><h2>'+escapeHtml(title)+'</h2><p>'+lines.slice(0,2).map(escapeHtml).join('<br>')+
      '</p>'+charts+ (charts?'<p class="tile-key">Zielone pola są pełne, pomarańczowe wymagają docięcia, fioletowe mają nietypowy kształt.</p>':'')+
      '<p><strong>'+escapeHtml(lines[2])+'</strong></p>'+
      lines.slice(3,3+plan.groups.length).map(line=>'<span class="cut-size">'+escapeHtml(line)+'</span>').join('')+
      lines.slice(3+plan.groups.length).map(line=>'<p class="tile-key">'+escapeHtml(line)+'</p>').join('')+'</section>';
  }).join('');
}

function packNotes(rows: readonly CostLine[]) {
  const notes = new Map<string, string>();
  for (const { supply } of rows) {
    if (!supply?.family) continue;
    const name = productName[supply.family];
    if (!notes.has(name)) notes.set(name, supply.note.replace(/^.+? · (?:\d{2}\.\d{2}\.\d{4}|cena własna)\. /, ''));
  }
  return [...notes];
}

function quoteStore(line: CostLine) {
  const product = line.url && parseProductLink(line.url);
  const seller=sellerFor(line.url);
  return product ? stores[product.store]+(seller?' · '+seller+' · tylko online':'') : '';
}

export function buildRoomCostSummary(design: RoomDesign): string {
  const cost = estimateRoomCost(design);
  const lines = [
    `Kosztorys: ${design.name}`,
    `Wymiary: ${formatPlNumber(design.lengthM)} × ${formatPlNumber(design.widthM)} × ${formatPlNumber(design.heightM)} m`,
    `${cost.missingCount ? 'Suma częściowa' : 'Suma'}: ${formatPln(cost.totalPLN)}${cost.missingCount ? ' · Bez ceny: ' + cost.missingCount : ''}`,
    '',
  ];
  const zones = wallNotes(design);
  if (zones.length)
    lines.push(
      'Zakres płytek na ścianach · powierzchnie netto',
      ...zones.flatMap((zone) => [zone.drawing.caption, ...zone.lines, ''])
    );
  const tops=worktopNotes(design);
  if(tops.length)lines.push('Blaty kuchenne',...tops,'');
  for (const row of kitchenNotes(design)) lines.push(row.title,row.hint,...row.lines,'');
  for(const {parts} of muralNotes(design))lines.push('Fototapeta',...parts,'');
  const tubs=tubNotes(design);
  if(tubs.length)lines.push('Wanny',...tubs,'');
  const fittings=mixerNotes(design);
  if(fittings.length) lines.push('Baterie łazienkowe', ...fittings, '');
  if (showerNotes(design).length) lines.push('Kabiny prysznicowe', ...showerNotes(design), '');
  if (sinkNotes(design).length) lines.push('Zlewozmywaki', ...sinkNotes(design), '');
  const basins=basinNotes(design);
  if (basins.length) lines.push('Umywalki i szafki', ...basins, '');
  lines.push(...mountingNotes(design));
  for (const info of joineryNotes(design)) lines.push(...info,'');
  for (const sheet of savedLayouts(design))
    lines.push(sheet.title, ...sheet.plan.panels.map(panelCaption), ...sheet.lines, '');
  for (const category of ORDER) {
    const rows = cost.lines.filter((line) => line.category === category);
    if (rows.length === 0) continue;
    lines.push(
      `${categoryLabel(category)}: ${rows.every((l) => l.missing) ? 'Brak ceny' : formatPln(cost.byCategory[category])}`
    );
    for (const line of rows) {
      const unit = unitFor(line.quantity,line.unit);
      lines.push(
        `- ${line.name}: ${formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)} ${unit}${line.owned ? ' · 0,00 zł' : line.missing ? ' · Brak ceny' : ` × ${formatPln(line.unitPricePLN)} = ${formatPln(line.totalPLN)}`}${quoteStore(line) ? ' · ' + quoteStore(line) : ''}${line.url ? ' · ' + line.url : ''}`
      );
    }
  }
  for (const [label, note] of packNotes(cost.lines)) lines.push('', label, note);
  lines.push('', 'Ceny orientacyjne. Sprawdź aktualną cenę w sklepie przed zakupem.');
  return lines.join('\n');
}

export function buildRoomCostHtml(design: RoomDesign, imageUri?: string | null): string {
  const cost = estimateRoomCost(design);
  const zones = wallNotes(design);
  const sections = ORDER.map((category) => {
    const rows = cost.lines.filter((line) => line.category === category);
    if (rows.length === 0) return '';
    const body = rows
      .map((line) => {
        const unit = unitFor(line.quantity,line.unit);
        return `<tr><td>${escapeHtml(line.name)}${quoteStore(line) ? '<br><small>'+escapeHtml(quoteStore(line))+'</small>' : ''}${line.url?.startsWith('https://') ? `<br><a href="${escapeHtml(line.url)}">Karta produktu</a>` : ''}</td><td>${formatPlNumber(line.quantity, Number.isInteger(line.quantity) ? 0 : 2)} ${escapeHtml(unit)}</td><td>${line.missing || line.owned ? '—' : formatPln(line.unitPricePLN)}</td><td>${line.missing ? 'Brak ceny' : formatPln(line.totalPLN)}</td></tr>`;
      })
      .join('');
    return `<h2>${categoryLabel(category)} · ${rows.every((l) => l.missing) ? 'Brak ceny' : formatPln(cost.byCategory[category])}</h2><table><colgroup><col class="pozycja"><col class="ilosc"><col class="cena"><col class="wartosc"></colgroup><thead><tr><th>Pozycja</th><th>Ilość</th><th>Cena jedn.</th><th>Wartość</th></tr></thead><tbody>${body}</tbody></table>`;
  }).join('');
  const image = imageUri ? `<img src="${escapeHtml(imageUri)}" alt="Widok pomieszczenia" />` : '';
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kosztorys ${escapeHtml(design.name)}</title><style>
    body{font-family:Arial,sans-serif;color:#0f172a;margin:24px;max-width:960px}
    img{display:block;width:100%;height:auto;border-radius:12px;margin:12px 0}
    table{width:100%;border-collapse:collapse;margin-bottom:16px;table-layout:fixed}
    col.pozycja{width:46%} col.ilosc,col.cena,col.wartosc{width:18%}
    th:nth-child(1),td:nth-child(1){width:46%}
    th:nth-child(2),td:nth-child(2),th:nth-child(3),td:nth-child(3),th:nth-child(4),td:nth-child(4){width:18%}
    th,td{border-bottom:1px solid #e2e8f0;text-align:left;padding:6px 4px;font-size:14px}
    h1{font-size:24px} h2{font-size:16px;margin:18px 0 6px}
    .usage{font-size:14px;line-height:1.55;overflow-wrap:anywhere;break-inside:avoid}
    .total{font-size:20px;font-weight:700;margin-top:16px}
    button{background:#C2410C;color:white;border:0;border-radius:8px;padding:10px 14px;font-size:15px}
    tr{break-inside:avoid}td{overflow-wrap:anywhere}a{color:#9a3412}
    @media(max-width:500px){body{margin:12px}th,td{font-size:13px;padding:7px 3px}}
    .wall-zone{display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid #e2e8f0;break-inside:avoid}
    .wall-zone svg{width:148px;height:108px;flex-shrink:0}
    .wall-zone p{font-size:14px;line-height:1.45;margin:4px 0;overflow-wrap:anywhere}
    .wall-zone div{min-width:0}
    .wall-zone p:first-of-type{color:#475569}
    h2{break-after:avoid}
    .tile-sheet,.tile-chart{break-inside:avoid}
    .tile-sheet{border-top:1px solid #cbd5e1;padding-top:8px;overflow-wrap:anywhere}
    .tile-sheet p{font-size:14px;line-height:1.55;margin:6px 0}
    .tile-chart{text-align:center;background:#f8fafc;padding:12px;margin:10px 0}
    .tile-chart svg{width:100%;height:230px}
    .tile-key{color:#475569}
    .cut-size{display:inline-block;border:1px solid #e2e8f0;border-radius:6px;margin:2px 6px 2px 0;padding:5px 8px;font-size:14px;max-width:100%}
    @media screen and (max-width:520px){.wall-zone{flex-direction:column;gap:8px}}
    @media print{img{max-height:320px;object-fit:contain}svg{print-color-adjust:exact}}
    @media print{button,.no-print{display:none !important}}
  </style></head><body>
    <button class="no-print" onclick="window.print()">Drukuj / PDF</button>
    <h1>Kosztorys pomieszczenia</h1>
    <p>${escapeHtml(design.name)} · ${formatPlNumber(design.lengthM)} × ${formatPlNumber(design.widthM)} × ${formatPlNumber(design.heightM)} m</p>
    ${image}
    ${
      zones.length
        ? '<h2>Zakres płytek na ścianach · powierzchnie netto</h2>' +
          zones
            .map(
              ({ drawing, lines }) =>
                '<section class="wall-zone">' +
                drawingSvg(drawing) +
                '<div><strong>' +
                escapeHtml(drawing.caption) +
                '</strong>' +
                lines.map((line) => '<p>' + escapeHtml(line) + '</p>').join('') +
                '</div></section>'
            )
            .join('')
        : ''
    }
    ${sections}
    <p class="total">${cost.missingCount ? 'Suma częściowa (bez ceny ' + cost.missingCount + ')' : 'Razem'}: ${formatPln(cost.totalPLN)}</p>
    <p>Ceny orientacyjne. Sprawdź aktualną cenę w sklepie przed zakupem.</p>
    ${packNotes(cost.lines).map(([label,note])=>'<p class="usage"><strong>'+escapeHtml(label)+'</strong><br>'+escapeHtml(note)+'</p>').join('')}
    ${muralNotes(design).map(({parts,diagram})=>'<section class="wall-zone">'+diagram+'<div><h2>Fototapeta</h2><p>'+parts.map(escapeHtml).join('<br>')+'</p></div></section>').join('')}
    ${tubNotes(design).map(l=>'<h2>Wanna</h2><p class="usage">'+escapeHtml(l)+'</p>').join('')}
    ${mixerNotes(design).map(l=>'<h2>Bateria łazienkowa</h2><p class="usage">'+escapeHtml(l)+'</p>').join('')}
    ${showerNotes(design).map(l=>'<h2>Kabina prysznicowa</h2><p class="usage">'+escapeHtml(l)+'</p>').join('')}
    ${sinkNotes(design).map(l=>'<h2>Zlewozmywak w zabudowie</h2><p class="usage">'+escapeHtml(l)+'</p>').join('')}
    ${basinNotes(design).map(l=>'<h2>Umywalka w łazience</h2><p class="usage">'+escapeHtml(l)+'</p>').join('')}
    ${kitchenNotes(design).map(row=>'<h2>Zabudowa kuchenna · '+escapeHtml(row.title)+'</h2><p class="usage">'+escapeHtml(row.hint)+'</p>'+row.lines.map(l=>'<p class="usage">'+escapeHtml(l)+'</p>').join('')).join('')}
    ${worktopNotes(design).length?'<section class="wall-zone"><div><h2>Blaty kuchenne</h2>'+worktopNotes(design).map(l=>'<p class="usage">'+escapeHtml(l)+'</p>').join('')+'</div></section>':''}
    ${printJoinery(design)}
    ${printMounts(design)}
    ${printLayouts(design)}
  </body></html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// A slot on a plan is reusable. A paid-for cabinet must not discharge
// the requirement for a different product later put in the same slot.
// A manually selected carton and a measured finish have different edit keys.
// Keep existing purchase IDs readable in both directions, including after Undo.
const measuredKeys = new Map<string,string>();
for (const finish of FINISH_CATALOG) {
  const ref = parseProductLink(finish.sourceUrl);
  if (ref) measuredKeys.set('store:' + ref.store + ':' + ref.sku, finish.id);
}
export function purchaseKey(line: CostLine) {
  const base = line.id.startsWith('supply-') ? line.id : 'designer-cost-' + line.editableKey;
  const sku=line.supply && line.url ? parseProductLink(line.url) : undefined;
  if(sku) return {materialId:base,legacyId:'designer-cost-store:'+sku.store+':'+sku.sku,modelUrl:sku.url};
  if (line.url && !line.supply && (line.packDemand || line.editableKey.startsWith('store:'))) {
    const ref = parseProductLink(line.url);
    if (ref) {
      const shopKey = 'store:' + ref.store + ':' + ref.sku;
      if (line.packDemand) return {materialId: base, alternateId: 'designer-cost-' + shopKey};
      if (line.editableKey === shopKey)
        return {materialId: base, alternateId: 'designer-cost-' + (measuredKeys.get(shopKey) ?? 'tile:' + shopKey)};
    }
  }
  const model =
    line.url && (line.category === 'wyposazenie' || line.category === 'instalacje')
      ? parseProductLink(line.url)
      : undefined;
  return model
    ? { materialId: base + ':sku:' + model.store + ':' + model.sku, legacyId: base, modelUrl: model.url }
    : { materialId: base };
}

export function shoppingLinesFromCost(design: RoomDesign): Array<{
  materialId: string;
  alternateId?: string;
  legacyId?: string;
  modelUrl?: string;
  tool: boolean;
  name: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  unitPrice: number;
  notes: string;
}> {
  const cost = estimateRoomCost(design);
  const seen = new Set<string>();
  const rows = [];
  for (const line of cost.lines) {
    if (line.owned || line.category === 'robocizna' || line.quantity <= 0) continue;
    const key = purchaseKey(line);
    const { materialId } = key;
    if (seen.has(materialId)) continue;
    seen.add(materialId);
    rows.push({
      ...key,
      tool: design.goods?.some((g) => g.id === line.id && g.kind === 'tool') ?? false,
      name: line.name,
      quantity: line.quantity,
      unit: line.unit,
      estimatedPrice: line.totalPLN,
      unitPrice: line.unitPricePLN,
      notes: [line.missing ? 'Brak ceny' : null, line.note, line.url].filter(Boolean).join(' · '),
    });
  }
  return rows;
}

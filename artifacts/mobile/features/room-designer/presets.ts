import type {
  DesignerRoomType,
  FloorFinish,
  FurnitureKind,
  StylePresetId,
  WallFinish,
} from '@/types/room-designer';

export interface FinishSwatch {
  readonly id: string;
  readonly labelPl: string;
  readonly color: string;
}

export const WALL_COLORS: readonly FinishSwatch[] = [
  { id: 'white', labelPl: 'Biel złamana', color: '#F8FAFC' },
  { id: 'warm', labelPl: 'Ciepły beż', color: '#F5E6D3' },
  { id: 'sage', labelPl: 'Szałwia', color: '#D9E4D4' },
  { id: 'sky', labelPl: 'Błękit', color: '#D6E6F5' },
  { id: 'clay', labelPl: 'Glina', color: '#E8C4B0' },
  { id: 'graphite', labelPl: 'Grafit', color: '#475569' },
  { id: 'navy', labelPl: 'Granat', color: '#1E3A5F' },
];

export const FLOOR_FINISHES: readonly {
  id: FloorFinish;
  labelPl: string;
  defaultColor: string;
}[] = [
  { id: 'oak-panels', labelPl: 'Panele dębowe', defaultColor: '#C4A574' },
  { id: 'parquet', labelPl: 'Parkiet', defaultColor: '#B08958' },
  { id: 'tiles', labelPl: 'Płytki', defaultColor: '#D6D3D1' },
  { id: 'concrete', labelPl: 'Beton', defaultColor: '#94A3B8' },
  { id: 'carpet', labelPl: 'Wykładzina', defaultColor: '#A8A29E' },
];

export const WALL_FINISHES: readonly { id: WallFinish; labelPl: string }[] = [
  { id: 'paint', labelPl: 'Kolor farby' },
  { id: 'wallpaper', labelPl: 'Tapeta' },
  { id: 'panels', labelPl: 'Panele ścienne' },
  { id: 'tiles', labelPl: 'Płytki' },
  { id: 'slats', labelPl: 'Lamele drewniane' },
  { id: 'brick', labelPl: 'Cegła dekoracyjna' },
  { id: 'architectural-concrete', labelPl: 'Beton architektoniczny' },
];

export interface StylePreset {
  readonly id: StylePresetId;
  readonly labelPl: string;
  readonly wallColor: string;
  readonly wallFinish: WallFinish;
  readonly floorFinish: FloorFinish;
  readonly floorColor: string;
  readonly furnitureTint: string;
}

export const STYLE_PRESETS: readonly StylePreset[] = [
  { id: 'scandinavian', labelPl: 'Skandynawski', wallColor: '#F8FAFC', wallFinish: 'paint', floorFinish: 'oak-panels', floorColor: '#D4B896', furnitureTint: '#E7E5E4' },
  { id: 'modern', labelPl: 'Nowoczesny', wallColor: '#F1F5F9', wallFinish: 'paint', floorFinish: 'concrete', floorColor: '#94A3B8', furnitureTint: '#334155' },
  { id: 'classic', labelPl: 'Klasyczny', wallColor: '#F5E6D3', wallFinish: 'wallpaper', floorFinish: 'parquet', floorColor: '#B08958', furnitureTint: '#7C4A2D' },
  { id: 'industrial', labelPl: 'Industrialny', wallColor: '#CBD5E1', wallFinish: 'panels', floorFinish: 'concrete', floorColor: '#64748B', furnitureTint: '#1E293B' },
  { id: 'cozy', labelPl: 'Przytulny', wallColor: '#E8C4B0', wallFinish: 'paint', floorFinish: 'carpet', floorColor: '#A8A29E', furnitureTint: '#9A3412' },
];

export function getStylePreset(id: StylePresetId): StylePreset {
  const preset = STYLE_PRESETS.find((p) => p.id === id);
  if (!preset) throw new Error(`Unknown style preset: ${id}`);
  return preset;
}

export const STARTER_LAYOUTS: Record<DesignerRoomType, readonly FurnitureKind[]> = {
  salon: ['sofa', 'coffee-table', 'tv-stand', 'floor-lamp', 'plant'],
  sypialnia: ['bed', 'nightstand', 'nightstand', 'wardrobe'],
  lazienka: ['bathtub', 'toilet', 'washbasin', 'washer'],
  kuchnia: ['kitchen-counter', 'fridge', 'dining-table', 'chair', 'chair'],
  przedpokoj: ['wardrobe', 'shelf', 'plant'],
  biuro: ['desk', 'office-chair', 'shelf', 'plant'],
  pokoj: ['bed', 'desk', 'wardrobe', 'chair'],
  inne: [],
};

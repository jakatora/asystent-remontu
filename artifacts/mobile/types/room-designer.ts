// ─── Interaktywny Konfigurator 3D — typy domeny ───────────────────────────────

export type DesignerRoomType =
  | 'salon'
  | 'sypialnia'
  | 'lazienka'
  | 'kuchnia'
  | 'przedpokoj'
  | 'biuro'
  | 'pokoj'
  | 'inne';

export type WallId = 'north' | 'south' | 'east' | 'west';

export type OpeningKind = 'door' | 'window';

export type FurnitureKind =
  | 'sofa'
  | 'armchair'
  | 'coffee-table'
  | 'tv-stand'
  | 'shelf'
  | 'bed'
  | 'nightstand'
  | 'wardrobe'
  | 'dresser'
  | 'kitchen-counter'
  | 'fridge'
  | 'stove'
  | 'sink'
  | 'dining-table'
  | 'chair'
  | 'bathtub'
  | 'shower'
  | 'toilet'
  | 'washbasin'
  | 'washer'
  | 'desk'
  | 'office-chair'
  | 'floor-lamp'
  | 'ceiling-lamp'
  | 'plant'
  | 'radiator'
  | 'wall-radiator'
  | 'partition'
  | 'rug'
  | 'wall-tv'
  | 'mirror'
  | 'towel-radiator'
  | 'wall-cabinet'
  | 'range-hood'
  | 'outlet'
  | 'light-switch'
  | 'ceiling-light-point'
  | 'wall-light-point';

export type FloorFinish = 'oak-panels' | 'tiles' | 'concrete' | 'carpet' | 'parquet';
export type TileDirection = 'wzdluz' | 'wpoprzek';
export type TileOffset = 'brak' | '1/2' | '1/3';
/** Crop preferences for the same product on any surface in one room. No remote URLs in saved rooms. */
export interface TilePhoto {
  readonly enabled: boolean;
  readonly turn: 0 | 1 | 2 | 3;
  readonly zoom: number;
}

export interface TileGrid {
  readonly centered: boolean;
  readonly jointMm: number;
  readonly depthMm?: number;
  /** Label consumption for the complete mosaic. Keyed by finish, separately for floor and walls. */
  readonly mosaicRates?: Readonly<Record<string, number>>;
  readonly grout: 'light' | 'sand' | 'grey' | 'graphite';
}
export type WaterproofingScope = 'wet' | 'room';
export type WallFinish = 'paint' | 'wallpaper' | 'panels' | 'tiles' | 'slats' | 'brick' | 'architectural-concrete';

/** Vertical distances from the floor. Optional horizontal distances use the
 * same origin as doors and windows on the longest uninterrupted wall run. */
export interface WallTileZone {
  readonly bottomM: number;
  readonly topM?: number;
  readonly startM?: number;
  readonly endM?: number;
  readonly paintId?: string;
}
export type LightingMood = 'day' | 'evening' | 'studio';

export interface WallSurface {
  readonly color: string;
  readonly finish: WallFinish;
}
export type StylePresetId = 'scandinavian' | 'modern' | 'classic' | 'industrial' | 'cozy';
export type ViewMode = 'plan' | '3d' | 'split';
export type CameraPresetId = 'isometric' | 'top' | 'corner' | 'interior' | 'ceiling';
/** Degrees, snapped to 15° steps in the editor. */
export type ItemRotation = number;

export interface RoomOpening {
  readonly id: string;
  /** SKU of a purchase, separate from the measured aperture in the wall. */
  readonly shopKey?: string;
  readonly swing?: 'in' | 'out';
  readonly hinges?: 'left' | 'right';
  readonly kind: OpeningKind;
  readonly wall: WallId;
  /** Distance from the wall start (west for N/S, north for E/W), metres. */
  readonly offsetM: number;
  readonly widthM: number;
  readonly heightM: number;
  /** Height of the bottom edge above the floor. Doors use 0. */
  readonly sillM: number;
}

export type KitchenCounterVariant = 'cook' | 'prep';
export type RoomShapeKind = 'rect' | 'l' | 'niche';

export interface ItemMaterials {
  readonly body?: string;
  readonly accent?: string;
  readonly top?: string;
}

export interface RoomCutout {
  readonly corner: 'ne' | 'nw' | 'se' | 'sw';
  readonly lengthM: number;
  readonly widthM: number;
}

export interface RoomNiche {
  readonly wall: WallId;
  readonly offsetM: number;
  readonly widthM: number;
  readonly depthM: number;
}

export interface PlacedItem {
  readonly id: string;
  readonly kind: FurnitureKind;
  readonly name: string;
  /** Chosen model and store, stored with the room so a later catalogue change cannot alter the quote. */
  readonly model?: FixtureModel;
  readonly lightOff?: boolean;
  /** Bottom edge above finished floor for a manually mounted object, in metres. */
  readonly mountM?: number;
  /** Confirmed sleep surface in cm and product IDs or 'owned' for each accessory. */
  readonly bedding?: {readonly width:number; readonly length:number; readonly mattress?:string; readonly support?:string};
  /** Bathroom mixer fixed to this fixture. Wall centre is above the finished floor. */
  readonly bathTap?: {
    readonly key:string;
    readonly mount:'deck'|'wall'|'floor';
    readonly offset:-1|0|1;
    readonly wallCm?:number;
    /** User measurements are separate from the supplier's catalogue entry. */
    readonly heightMm?:number;
    readonly reachMm?:number;
    readonly spoutMm?:number;
  };
  /** Total heightM includes this tray's elevation above the finished floor. */
  readonly tubProfile?: 'oval' | 'rectangle' | 'flatBack';
  readonly showerBase?: { readonly key: string; readonly liftCm: number };
  readonly fittedSink?: {
    readonly shopKey: string;
    readonly tapKey?: string;
    /** Manually confirmed overall height. Only for models without a catalogue height. */
    readonly tapHeightMm?: number;
    readonly topDepthCm: number;
    readonly side: 'left' | 'right';
  };
  /** Keeps adjacent runs separate and remembers the unused part of the planned wall. */
  readonly kitchenRow?: {
    readonly group: string;
    readonly segment: string;
    readonly leftM: number;
    readonly spanM: number;
    readonly count: number;
  };
  /** Centre of the item on the floor plan, metres. */
  readonly x: number;
  readonly y: number;
  readonly widthM: number;
  readonly depthM: number;
  readonly heightM: number;
  readonly rotationDeg: ItemRotation;
  readonly color: string;
  /** Kitchen counters: cook run has sink + induction; prep run is drawers only. */
  readonly variant?: KitchenCounterVariant;
  /** Optional furniture finishes: body, fronts or upholstery, countertop. */
  readonly materials?: ItemMaterials;
}

export interface FixtureModel {
  readonly rug?: {shape:'round'|'oval'|'rectangle'; visualHeight?:true; stripes?:true};
  /** User-selected interpretation of a product outside the measured catalogue. */
  readonly basinType?: 'counter' | 'bowl' | 'hanging' | 'standing';
  readonly name: string;
  readonly url: string;
  readonly image?: string;
  readonly price?: number;
  readonly fetchedAt?: string;
  /** Matched closed and extended lengths of the same top, in cm. */
  readonly table?: { closedCm:number; openCm:number; depthCm:number; heightCm:number };
}

export interface RoomGood {
  readonly id: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly kind: 'tool' | 'material';
  readonly price?: number;
  /** Coverage of the pack for which the store confirmed the price. */
  readonly packM2?: number;
  readonly store?: string;
  readonly url?: string;
  readonly image?: string;
}

/** One fixed-size picture on the longest continuous part of a wall. Position is
 * relative to the viewer inside the room looking at this wall. */
export interface WallMural {
  readonly good:RoomGood;
  readonly widthCm:number;
  readonly heightCm:number;
  readonly horizontal:'start'|'center'|'end';
  readonly vertical:'start'|'center'|'end';
  readonly usePhoto:boolean;
  readonly subtractPaint:boolean;
  readonly panels?:number;
  readonly color:string;
}

export interface RoomTile {
  readonly soldByPiece?: true;
  /** Older projects store ceramic tiles without this field. */
  readonly kind?: 'tile' | 'paint' | 'wallpaper' | 'floor-panel' | 'wall-panel';
  readonly canLiters?: number;
  readonly coverageM2PerLiter?: number;
  readonly coats?: number;
  readonly repeatCm?: number;
  readonly shiftCm?: number;
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly image?: string;
  readonly color: string;
  readonly widthCm: number;
  readonly heightCm: number;
  readonly packageM2: number;
  readonly packagePricePLN?: number;
  readonly checkedOn?: string;
}

export interface RoomDesign {
  readonly tilePhotos?: Readonly<Record<string, TilePhoto>>;
  readonly floorTileGrid?: TileGrid;
  readonly wallTileGrid?: TileGrid;
  readonly goods?: readonly RoomGood[];
  readonly tiles?: readonly RoomTile[];
  /** Saved catalogue references only. Samples aren't purchases or applied finishes. */
  readonly finishSamples?: Partial<Record<'floor' | 'wall', readonly string[]>>;
  readonly id: string;
  readonly name: string;
  readonly roomType: DesignerRoomType;
  readonly projectId?: string;
  readonly lengthM: number;
  readonly widthM: number;
  readonly heightM: number;
  /** Missing on older designs, which stay rectangular. */
  readonly shape?: RoomShapeKind;
  readonly cutout?: RoomCutout;
  readonly niche?: RoomNiche;
  readonly openings: readonly RoomOpening[];
  readonly items: readonly PlacedItem[];
  readonly wallColor: string;
  readonly wallFinish: WallFinish;
  readonly wallOverrides?: Partial<Record<WallId, WallSurface>>;
  readonly lightingMood: LightingMood;
  readonly floorFinish: FloorFinish;
  readonly floorColor: string;
  /** Purchasable finish from the designer catalog. Missing on older saved designs. */
  readonly floorMaterialId?: string;
  readonly wallMaterialId?: string;
  readonly ceilingPaintId?: string;
  readonly wallMaterialOverrides?: Partial<Record<WallId, string>>;
  /** User-edited unit prices in PLN, keyed by material id, item id, or `kind:<kind>`. */
  readonly priceOverrides?: Readonly<Record<string, number>>;
  readonly includeLabor?: boolean;
  /** Item ids marked "Mam już" and left out of the room cost. */
  readonly ownedItemIds?: readonly string[];
  readonly fixtureTiers?: Readonly<Partial<Record<FurnitureKind, 'budget' | 'standard' | 'premium'>>>;
  readonly floorTileDirection?: TileDirection;
  readonly wallTileDirection?: TileDirection;
  readonly floorTileOffset?: TileOffset;
  readonly wallTileOffset?: TileOffset;
  /** Wall tile height in meters. Missing means up to the ceiling. */
  readonly wallTileHeightM?: number;
  readonly murals?: Partial<Record<WallId,WallMural>>;
  readonly wallTileZones?: Partial<Record<WallId, WallTileZone>>;
  readonly supplyPlans?: Partial<Record<SupplyFamily, SupplyPlan>>;
  readonly waterproofingScope?: WaterproofingScope;
  readonly stylePreset: StylePresetId;
  readonly gridM: number;
  readonly snapEnabled: boolean;
  readonly showInstallations: boolean;
  readonly variantGroupId?: string;
  readonly variantLabel?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface RoomAreas {
  readonly floorM2: number;
  readonly ceilingM2: number;
  readonly perimeterM: number;
  readonly grossWallM2: number;
  readonly openingM2: number;
  readonly netWallM2: number;
}

export interface CatalogItem {
  readonly kind: FurnitureKind;
  readonly namePl: string;
  readonly nameEn: string;
  readonly widthM: number;
  readonly depthM: number;
  readonly heightM: number;
  readonly color: string;
  readonly category: 'living' | 'sleep' | 'kitchen' | 'bath' | 'office' | 'decor' | 'build' | 'wall' | 'install';
  readonly clearanceFrontM: number;
  readonly roomTypes: readonly DesignerRoomType[];
}

export interface CollisionHit {
  readonly itemId: string;
  readonly otherId: string;
}

export interface ClearanceIssue {
  readonly itemId: string;
  readonly reason: 'front' | 'wall' | 'overlap' | 'bounds';
}

export interface CameraPose {
  readonly position: readonly [number, number, number];
  readonly target: readonly [number, number, number];
  readonly fov: number;
}

export type SupplyFamily = 'adhesive' | 'waterproofing' | 'silicone';
export type SupplyPlan = {
  readonly shop?: 'castorama' | 'merkurymarket' | 'leroymerlin' | 'bricomarche';
  readonly owned?: boolean;
  readonly kgPerM2?: number;
};

export interface MaterialSuggestion {
  readonly materialId: string;
  readonly name: string;
  readonly quantity: number;
  readonly unit: string;
  readonly notes: string;
}

export interface InstallationCounts {
  readonly outlets: number;
  readonly switches: number;
  readonly lightPoints: number;
}

export interface DesignComparison {
  readonly floorM2: number;
  readonly netWallM2: number;
  readonly itemCount: number;
  readonly furnitureCount: number;
  readonly wallFinish: WallFinish;
  readonly floorFinish: FloorFinish;
  readonly wallColor: string;
  readonly floorColor: string;
  readonly paintLiters: number;
  readonly flooringM2: number;
  readonly installations: InstallationCounts;
}

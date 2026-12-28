import { cameraForPreset, wallsHiddenForCamera } from './camera';
import { itemFootprint } from './geometry';
import { isCeilingKind, itemBaseYM, itemHiddenByCutaway, visiblePlanItems } from './placement';
import type { CameraPresetId, FurnitureKind, RoomDesign, WallId } from '@/types/room-designer';

export interface SceneMesh {
  readonly id: string;
  readonly role: 'floor' | 'wall' | 'baseboard' | 'opening' | 'item' | 'shadow';
  readonly kind?: FurnitureKind | 'door' | 'window';
  readonly wall?: WallId;
  readonly itemId?: string;
  readonly position: readonly [number, number, number];
  readonly size: readonly [number, number, number];
  readonly rotationY: number;
  readonly color: string;
  readonly visible: boolean;
}

export interface SceneGraph {
  readonly meshes: readonly SceneMesh[];
  readonly hiddenWalls: readonly WallId[];
  readonly cameraPreset: CameraPresetId;
}

const WALL_THICKNESS = 0.08;
const BASEBOARD_H = 0.08;

function wallMesh(
  design: RoomDesign,
  wall: WallId,
  hidden: readonly WallId[]
): SceneMesh {
  const visible = !hidden.includes(wall);
  const h = design.heightM;
  if (wall === 'north') {
    return {
      id: 'wall-north',
      role: 'wall',
      wall,
      position: [design.lengthM / 2, h / 2, 0],
      size: [design.lengthM, h, WALL_THICKNESS],
      rotationY: 0,
      color: design.wallColor,
      visible,
    };
  }
  if (wall === 'south') {
    return {
      id: 'wall-south',
      role: 'wall',
      wall,
      position: [design.lengthM / 2, h / 2, design.widthM],
      size: [design.lengthM, h, WALL_THICKNESS],
      rotationY: 0,
      color: design.wallColor,
      visible,
    };
  }
  if (wall === 'west') {
    return {
      id: 'wall-west',
      role: 'wall',
      wall,
      position: [0, h / 2, design.widthM / 2],
      size: [WALL_THICKNESS, h, design.widthM],
      rotationY: 0,
      color: design.wallColor,
      visible,
    };
  }
  return {
    id: 'wall-east',
    role: 'wall',
    wall,
    position: [design.lengthM, h / 2, design.widthM / 2],
    size: [WALL_THICKNESS, h, design.widthM],
    rotationY: 0,
    color: design.wallColor,
    visible,
  };
}

function openingPosition(design: RoomDesign, opening: RoomDesign['openings'][number]): [number, number, number] {
  const y = opening.sillM + opening.heightM / 2;
  if (opening.wall === 'north') return [opening.offsetM + opening.widthM / 2, y, 0];
  if (opening.wall === 'south') return [opening.offsetM + opening.widthM / 2, y, design.widthM];
  if (opening.wall === 'west') return [0, y, opening.offsetM + opening.widthM / 2];
  return [design.lengthM, y, opening.offsetM + opening.widthM / 2];
}

export function buildSceneGraph(design: RoomDesign, cameraPreset: CameraPresetId = 'isometric'): SceneGraph {
  const camera = cameraForPreset(cameraPreset, design);
  const hiddenWalls = wallsHiddenForCamera(camera.position, design, cameraPreset);
  const meshes: SceneMesh[] = [
    {
      id: 'floor',
      role: 'floor',
      position: [design.lengthM / 2, 0, design.widthM / 2],
      size: [design.lengthM, 0.04, design.widthM],
      rotationY: 0,
      color: design.floorColor,
      visible: true,
    },
    wallMesh(design, 'north', hiddenWalls),
    wallMesh(design, 'south', hiddenWalls),
    wallMesh(design, 'west', hiddenWalls),
    wallMesh(design, 'east', hiddenWalls),
    {
      id: 'baseboard-north',
      role: 'baseboard',
      wall: 'north',
      position: [design.lengthM / 2, BASEBOARD_H / 2, 0.05],
      size: [design.lengthM, BASEBOARD_H, 0.03],
      rotationY: 0,
      color: '#E7E5E4',
      visible: !hiddenWalls.includes('north'),
    },
    {
      id: 'baseboard-south',
      role: 'baseboard',
      wall: 'south',
      position: [design.lengthM / 2, BASEBOARD_H / 2, design.widthM - 0.05],
      size: [design.lengthM, BASEBOARD_H, 0.03],
      rotationY: 0,
      color: '#E7E5E4',
      visible: !hiddenWalls.includes('south'),
    },
    {
      id: 'baseboard-west',
      role: 'baseboard',
      wall: 'west',
      position: [0.05, BASEBOARD_H / 2, design.widthM / 2],
      size: [0.03, BASEBOARD_H, design.widthM],
      rotationY: 0,
      color: '#E7E5E4',
      visible: !hiddenWalls.includes('west'),
    },
    {
      id: 'baseboard-east',
      role: 'baseboard',
      wall: 'east',
      position: [design.lengthM - 0.05, BASEBOARD_H / 2, design.widthM / 2],
      size: [0.03, BASEBOARD_H, design.widthM],
      rotationY: 0,
      color: '#E7E5E4',
      visible: !hiddenWalls.includes('east'),
    },
  ];

  for (const opening of design.openings) {
    const hidden = hiddenWalls.includes(opening.wall);
    meshes.push({
      id: opening.id,
      role: 'opening',
      kind: opening.kind,
      wall: opening.wall,
      position: openingPosition(design, opening),
      size: [
        opening.wall === 'east' || opening.wall === 'west' ? 0.06 : opening.widthM,
        opening.heightM,
        opening.wall === 'north' || opening.wall === 'south' ? 0.06 : opening.widthM,
      ],
      rotationY: 0,
      color: opening.kind === 'door' ? '#92400E' : '#7DD3FC',
      visible: !hidden,
    });
  }

  for (const item of visiblePlanItems(design)) {
    const footprint = itemFootprint(item);
    const y = isCeilingKind(item.kind)
      ? design.heightM - item.heightM / 2
      : itemBaseYM(item, design.heightM) + item.heightM / 2;
    meshes.push({
      id: `item-${item.id}`,
      role: 'item',
      kind: item.kind,
      itemId: item.id,
      position: [item.x, y, item.y],
      size: [footprint.width, item.heightM, footprint.depth],
      rotationY: (item.rotationDeg * Math.PI) / 180,
      color: item.color,
      visible: !itemHiddenByCutaway(item, hiddenWalls),
    });
    if (!isCeilingKind(item.kind)) {
      meshes.push({
        id: `shadow-${item.id}`,
        role: 'shadow',
        itemId: item.id,
        position: [item.x, 0.005, item.y],
        size: [footprint.width * 0.92, 0.01, footprint.depth * 0.92],
        rotationY: (item.rotationDeg * Math.PI) / 180,
        color: '#0F172A',
        visible: !itemHiddenByCutaway(item, hiddenWalls),
      });
    }
  }

  return { meshes, hiddenWalls, cameraPreset };
}

export function sceneItemIds(graph: SceneGraph): string[] {
  return graph.meshes.filter((mesh) => mesh.role === 'item' && mesh.itemId).map((mesh) => mesh.itemId as string);
}

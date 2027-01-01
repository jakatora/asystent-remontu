import { cameraForPreset, wallsHiddenForCamera } from './camera';
import { wallSegments, openingStart, roomShapeOf } from './room-shape';
import { wallFaces } from './wall-zones';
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

function wallMeshes(design: RoomDesign, hidden: readonly WallId[]): SceneMesh[] {
  return wallSegments(design).flatMap((s) =>
    wallFaces(design, s).map((face, i): SceneMesh => {
      const prefix = roomShapeOf(design) === 'rect' ? 'wall-' + s.wall : 'wall-' + s.wall + '-' + s.id;
      return {
        id: i === 0 ? prefix : prefix + '-' + i,
        role: 'wall',
        wall: s.wall,
        visible: !hidden.includes(s.wall),
        position: [face.cx, face.cy, face.cz],
        rotationY: 0,
        color: face.color,
        size: face.across ? [face.width, face.height, WALL_THICKNESS] : [WALL_THICKNESS, face.height, face.width],
      };
    })
  );
}

function openingPosition(design: RoomDesign, opening: RoomDesign['openings'][number]): [number, number, number] {
  const s = openingStart(design, opening);
  return [
    s.x + (s.along ? opening.widthM / 2 : 0),
    opening.sillM + opening.heightM / 2,
    s.y + (s.along ? 0 : opening.widthM / 2),
  ];
}

export function buildSceneGraph(design: RoomDesign, cameraPreset: CameraPresetId = 'isometric',position?:readonly [number,number,number]): SceneGraph {
  const camera = cameraForPreset(cameraPreset, design);
  const hiddenWalls = wallsHiddenForCamera(position??camera.position, design, cameraPreset);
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
    ...wallMeshes(design, hiddenWalls),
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

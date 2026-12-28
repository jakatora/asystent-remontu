import { parseDesign, serializeDesign } from './serialize';
import type { RoomDesign } from '@/types/room-designer';

export interface DesignStore {
  list(): Promise<RoomDesign[]>;
  get(id: string): Promise<RoomDesign | null>;
  save(design: RoomDesign): Promise<void>;
  remove(id: string): Promise<void>;
  findByProject(projectId: string): Promise<RoomDesign[]>;
}

export function createMemoryDesignStore(seed: readonly RoomDesign[] = []): DesignStore {
  const map = new Map<string, RoomDesign>(seed.map((design) => [design.id, design]));

  const sorted = () =>
    [...map.values()].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));

  return {
    async list() {
      return sorted();
    },
    async get(id) {
      return map.get(id) ?? null;
    },
    async save(design) {
      map.set(design.id, design);
    },
    async remove(id) {
      map.delete(id);
    },
    async findByProject(projectId) {
      return sorted().filter((design) => design.projectId === projectId);
    },
  };
}

export function createJsonDesignStore(options: {
  read: () => Promise<string | null>;
  write: (value: string) => Promise<void>;
}): DesignStore {
  const loadAll = async (): Promise<RoomDesign[]> => {
    const raw = await options.read();
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((entry) => (typeof entry === 'string' ? parseDesign(entry) : parseDesign(JSON.stringify(entry))))
        .filter((design): design is RoomDesign => design !== null);
    } catch {
      return [];
    }
  };

  const persist = async (designs: RoomDesign[]) => {
    await options.write(JSON.stringify(designs.map((design) => JSON.parse(serializeDesign(design)))));
  };

  return {
    async list() {
      const designs = await loadAll();
      return designs.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
    },
    async get(id) {
      const designs = await loadAll();
      return designs.find((design) => design.id === id) ?? null;
    },
    async save(design) {
      const designs = await loadAll();
      const next = designs.filter((entry) => entry.id !== design.id);
      next.unshift(design);
      await persist(next);
    },
    async remove(id) {
      const designs = await loadAll();
      await persist(designs.filter((entry) => entry.id !== id));
    },
    async findByProject(projectId) {
      const designs = await loadAll();
      return designs.filter((design) => design.projectId === projectId);
    },
  };
}

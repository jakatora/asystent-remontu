import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { roomDesignsRepo } from '@/db/repositories/room-designs.repo';
import { createJsonDesignStore } from '@/features/room-designer/persistence';
import { clearCheckpoint, recover } from '@/features/room-designer/recovery';
import { createRoomDesign, duplicateAsVariant, duplicateDesign, type CreateDesignInput } from '@/features/room-designer/factory';
import { createArrangement, type ArrangementId } from '@/features/room-designer/templates';
import type { RoomDesign } from '@/types/room-designer';

const FALLBACK_KEY = 'room-designs-v1';

const fallbackStore = createJsonDesignStore({
  read: () => AsyncStorage.getItem(FALLBACK_KEY),
  write: (value) => AsyncStorage.setItem(FALLBACK_KEY, value),
});

interface RoomDesignerContextValue {
  readonly designs: RoomDesign[];
  readonly isLoading: boolean;
  refresh: () => Promise<void>;
  createDesign: (input: CreateDesignInput) => Promise<RoomDesign>;
  createFromArrangement: (id: ArrangementId) => Promise<RoomDesign>;
  saveDesign: (design: RoomDesign) => Promise<void>;
  removeDesign: (id: string) => Promise<void>;
  duplicate: (id: string) => Promise<RoomDesign | null>;
  duplicateVariant: (id: string) => Promise<RoomDesign | null>;
  getDesign: (id: string) => Promise<RoomDesign | null>;
  findByProject: (projectId: string) => Promise<RoomDesign[]>;
}

const RoomDesignerContext = createContext<RoomDesignerContextValue | null>(null);

async function listDesigns(): Promise<RoomDesign[]> {
  try {
    return (await roomDesignsRepo.findAll()).map(d=>recover(d));
  } catch (error) {
    console.warn('[RoomDesigner] sqlite list failed, using fallback', error);
    return (await fallbackStore.list()).map(d=>recover(d));
  }
}

async function persistDesign(design: RoomDesign): Promise<void> {
  let written = false;
  try {
    await roomDesignsRepo.save(design);
    written = true;
  } catch (error) {
    console.warn('[RoomDesigner] sqlite save failed, using fallback', error);
  }
  await fallbackStore.save(design);
  if (written) clearCheckpoint(design);
}

export function RoomDesignerProvider({ children }: PropsWithChildren) {
  const [designs, setDesigns] = useState<RoomDesign[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const designsRef = useRef<RoomDesign[]>([]);
  designsRef.current = designs;

  const refresh = useCallback(async () => {
    const next = await listDesigns();
    setDesigns(next);
  }, []);

  useEffect(() => {
    let mounted = true;
    listDesigns()
      .then((next) => {
        if (mounted) setDesigns(next);
      })
      .catch((error) => {
        console.warn('[RoomDesigner] init error', error);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const createDesign = useCallback(async (input: CreateDesignInput) => {
    const design = createRoomDesign(input);
    await persistDesign(design);
    setDesigns((prev) => [design, ...prev.filter((entry) => entry.id !== design.id)]);
    return design;
  }, []);

  const createFromArrangement = useCallback(async (id: ArrangementId) => {
    const design = createArrangement(id);
    await persistDesign(design);
    setDesigns((prev) => [design, ...prev.filter((entry) => entry.id !== design.id)]);
    return design;
  }, []);

  const saveDesign = useCallback(async (design: RoomDesign) => {
    await persistDesign(design);
    setDesigns((prev) => {
      const rest = prev.filter((entry) => entry.id !== design.id);
      return [design, ...rest];
    });
  }, []);

  const removeDesign = useCallback(async (id: string) => {
    try {
      await roomDesignsRepo.remove(id);
    } catch (error) {
      console.warn('[RoomDesigner] sqlite remove failed', error);
    }
    await fallbackStore.remove(id);
    clearCheckpoint(id);
    setDesigns((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const duplicate = useCallback(async (id: string) => {
    const source = designsRef.current.find((entry) => entry.id === id) ?? (await roomDesignsRepo.findById(id).catch(() => null));
    if (!source) return null;
    const copy = duplicateDesign(source);
    await persistDesign(copy);
    setDesigns((prev) => [copy, ...prev]);
    return copy;
  }, []);

  const duplicateVariant = useCallback(async (id: string) => {
    const source = designsRef.current.find((entry) => entry.id === id) ?? (await roomDesignsRepo.findById(id).catch(() => null));
    if (!source) return null;
    const siblings = designsRef.current.length > 0 ? designsRef.current : await listDesigns();
    const next = duplicateAsVariant(source, siblings);
    await persistDesign(next.source);
    await persistDesign(next.variant);
    setDesigns((prev) => {
      const rest = prev.filter((entry) => entry.id !== next.source.id && entry.id !== next.variant.id);
      return [next.variant, next.source, ...rest];
    });
    return next.variant;
  }, []);

  const getDesign = useCallback(async (id: string) => {
    const cached = designsRef.current.find((entry) => entry.id === id);
    if (cached) return recover(cached);
    try {
      const fromDb = await roomDesignsRepo.findById(id);
      if (fromDb) return recover(fromDb);
    } catch {
      // fallback below
    }
    const saved=await fallbackStore.get(id);
    return saved && recover(saved);
  }, []);

  const findByProject = useCallback(async (projectId: string) => {
    try {
      const fromDb = await roomDesignsRepo.findByProject(projectId);
      if (fromDb.length > 0) return fromDb.map(d=>recover(d));
    } catch {
      // fallback below
    }
    return (await fallbackStore.findByProject(projectId)).map(d=>recover(d));
  }, []);

  const value = useMemo<RoomDesignerContextValue>(
    () => ({
      designs,
      isLoading,
      refresh,
      createDesign,
      createFromArrangement,
      saveDesign,
      removeDesign,
      duplicate,
      duplicateVariant,
      getDesign,
      findByProject,
    }),
    [designs, isLoading, refresh, createDesign, createFromArrangement, saveDesign, removeDesign, duplicate, duplicateVariant, getDesign, findByProject]
  );

  return <RoomDesignerContext.Provider value={value}>{children}</RoomDesignerContext.Provider>;
}

export function useRoomDesigner(): RoomDesignerContextValue {
  const ctx = useContext(RoomDesignerContext);
  if (!ctx) throw new Error('useRoomDesigner must be used within RoomDesignerProvider');
  return ctx;
}

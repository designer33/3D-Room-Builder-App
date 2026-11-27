import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CanvasObject, EditorState } from '../types';
import { uuidv4 } from '../utils/uuid';

const MAX_HISTORY = 50;

interface EditorStore extends EditorState {
  // Actions
  addObject: (obj: Omit<CanvasObject, 'objectId'>) => void;
  updateObject: (objectId: string, changes: Partial<CanvasObject>) => void;
  removeObject: (objectId: string) => void;
  selectObject: (objectId: string | null) => void;
  duplicateObject: (objectId: string) => void;
  bringForward: (objectId: string) => void;
  sendBackward: (objectId: string) => void;
  setBackground: (bg: string | null) => void;
  setWallColor: (color: string) => void;
  setFloorType: (floor: string) => void;
  setLighting: (lighting: string) => void;
  setZoom: (zoom: number) => void;
  setPan: (x: number, y: number) => void;
  setProjectName: (name: string) => void;
  setRoomType: (type: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  resetCanvas: () => void;
  saveHistory: () => void;
  getSelectedObject: () => CanvasObject | null;
  getObjectsByZIndex: () => CanvasObject[];
}

const initialState: EditorState = {
  objects: [],
  selectedObjectId: null,
  roomBackground: null,
  roomType: 'living-room',
  wallColor: '#FFFFFF',
  floorType: 'light-wood',
  lighting: 'neutral',
  zoom: 1,
  panX: 0,
  panY: 0,
  history: [],
  historyIndex: -1,
  projectName: 'My Dream Room',
};

export const useEditorStore = create<EditorStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      saveHistory: () => {
        const { objects, history, historyIndex } = get();
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push([...objects.map(o => ({ ...o }))]);
        if (newHistory.length > MAX_HISTORY) newHistory.shift();
        set({ history: newHistory, historyIndex: newHistory.length - 1 });
      },

      addObject: (obj) => {
        get().saveHistory();
        const { objects } = get();
        const maxZ = objects.reduce((max, o) => Math.max(max, o.zIndex ?? 0), 0);
        const newObj: CanvasObject = { ...obj, zIndex: maxZ + 1, objectId: uuidv4() };
        set((s) => ({
          objects: [...s.objects, newObj],
          selectedObjectId: newObj.objectId,
        }));
      },

      updateObject: (objectId, changes) => {
        set((s) => ({
          objects: s.objects.map((o) =>
            o.objectId === objectId ? { ...o, ...changes } : o
          ),
        }));
      },

      removeObject: (objectId) => {
        get().saveHistory();
        set((s) => ({
          objects: s.objects.filter((o) => o.objectId !== objectId),
          selectedObjectId: s.selectedObjectId === objectId ? null : s.selectedObjectId,
        }));
      },

      selectObject: (objectId) => set({ selectedObjectId: objectId }),

      duplicateObject: (objectId) => {
        get().saveHistory();
        const { objects } = get();
        const obj = objects.find((o) => o.objectId === objectId);
        if (!obj) return;
        const maxZ = objects.reduce((max, o) => Math.max(max, o.zIndex ?? 0), 0);
        const newObj: CanvasObject = {
          ...obj,
          objectId: uuidv4(),
          x: obj.x + 20,
          y: obj.y + 20,
          zIndex: maxZ + 1,
        };
        set((s) => ({
          objects: [...s.objects, newObj],
          selectedObjectId: newObj.objectId,
        }));
      },

      bringForward: (objectId) => {
        get().saveHistory();
        set((s) => {
          const sorted = [...s.objects].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
          const idx = sorted.findIndex((o) => o.objectId === objectId);
          if (idx === -1 || idx === sorted.length - 1) return s;
          [sorted[idx], sorted[idx + 1]] = [sorted[idx + 1], sorted[idx]];
          const zMap = new Map(sorted.map((o, i) => [o.objectId, i + 1]));
          return {
            objects: s.objects.map((o) => ({
              ...o,
              zIndex: zMap.get(o.objectId) ?? o.zIndex,
            })),
          };
        });
      },

      sendBackward: (objectId) => {
        get().saveHistory();
        set((s) => {
          const sorted = [...s.objects].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
          const idx = sorted.findIndex((o) => o.objectId === objectId);
          if (idx <= 0) return s;
          [sorted[idx], sorted[idx - 1]] = [sorted[idx - 1], sorted[idx]];
          const zMap = new Map(sorted.map((o, i) => [o.objectId, i + 1]));
          return {
            objects: s.objects.map((o) => ({
              ...o,
              zIndex: zMap.get(o.objectId) ?? o.zIndex,
            })),
          };
        });
      },

      setBackground: (bg) => set({ roomBackground: bg }),
      setWallColor: (color) => set({ wallColor: color }),
      setFloorType: (floor) => set({ floorType: floor }),
      setLighting: (lighting) => set({ lighting }),
      setZoom: (zoom) => set({ zoom: Math.min(3, Math.max(0.3, zoom)) }),
      setPan: (x, y) => set({ panX: x, panY: y }),
      setProjectName: (name) => set({ projectName: name }),
      setRoomType: (type) => set({ roomType: type }),

      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex <= 0) return;
        const newIndex = historyIndex - 1;
        set({ objects: [...history[newIndex]], historyIndex: newIndex });
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex >= history.length - 1) return;
        const newIndex = historyIndex + 1;
        set({ objects: [...history[newIndex]], historyIndex: newIndex });
      },

      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1,

      resetCanvas: () => {
        set({ ...initialState, history: [], historyIndex: -1 });
      },

      getSelectedObject: () => {
        const { objects, selectedObjectId } = get();
        return objects.find((o) => o.objectId === selectedObjectId) ?? null;
      },

      getObjectsByZIndex: () => [...get().objects],
    }),
    {
      name: 'mdc-editor-store',
      partialize: (s) => ({
        objects: s.objects,
        roomBackground: s.roomBackground,
        roomType: s.roomType,
        wallColor: s.wallColor,
        floorType: s.floorType,
        lighting: s.lighting,
        projectName: s.projectName,
      }),
    }
  )
);

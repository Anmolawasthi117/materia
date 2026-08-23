import { create } from 'zustand';
import { studioCalcDb } from '../db';
import type { CalcInputs, DimensionUnit, QuoteResult, QuoteSession } from '../types';

interface CalcState extends CalcInputs {
  isOpen: boolean;
  selectedMaterialId: string | null;
  sessions: QuoteSession[];
  isSaving: boolean;
  openCalculator: (materialId: string) => void;
  closeCalculator: () => void;
  setSelectedMaterialId: (id: string | null) => void;
  setUnit: (unit: DimensionUnit) => void;
  setDimensionUnit: (field: 'widthUnit' | 'heightUnit', unit: DimensionUnit) => void;
  setNumericField: (field: 'roomLength' | 'roomHeight' | 'wallCount' | 'laborRatePerPanel', value: number) => void;
  loadSessions: () => Promise<void>;
  saveSession: (materialId: string, result: QuoteResult) => Promise<void>;
}

export const useCalcStore = create<CalcState>((set, get) => ({
  isOpen: false,
  selectedMaterialId: null,
  widthUnit: 'mm',
  heightUnit: 'mm',
  roomLength: 3600,
  roomHeight: 2700,
  wallCount: 1,
  laborRatePerPanel: 650,
  sessions: [],
  isSaving: false,

  openCalculator: (selectedMaterialId) => set({ selectedMaterialId, isOpen: true }),
  closeCalculator: () => set({ isOpen: false }),
  setSelectedMaterialId: (selectedMaterialId) => set({ selectedMaterialId }),
  setUnit: (unit) => set({ widthUnit: unit, heightUnit: unit }),
  setDimensionUnit: (field, unit) => set({ [field]: unit } as Partial<CalcState>),
  setNumericField: (field, value) => set({ [field]: Number.isFinite(value) ? value : 0 } as Partial<CalcState>),
  loadSessions: async () => {
    const sessions = await studioCalcDb.sessions.orderBy('updatedAt').reverse().toArray();
    set({ sessions });
  },

  saveSession: async (materialId, result) => {
    set({ isSaving: true });
    const state = get();
    const now = Date.now();
    const session: QuoteSession = {
      id: crypto.randomUUID(),
      materialId,
      title: `Quote ${new Date(now).toLocaleDateString('en-IN')}`,
      inputs: {
        roomLength: state.roomLength,
        roomHeight: state.roomHeight,
        wallCount: state.wallCount,
        widthUnit: state.widthUnit,
        heightUnit: state.heightUnit,
        laborRatePerPanel: state.laborRatePerPanel,
      },
      result,
      createdAt: now,
      updatedAt: now,
    };
    await studioCalcDb.sessions.put(session);
    set((current) => ({ sessions: [session, ...current.sessions], isSaving: false }));
  },
}));

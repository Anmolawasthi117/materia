import { create } from 'zustand';
import { studioCalcDb } from '../db';
import type { CatalogFilter, Material, MaterialDraft } from '../types';

interface MaterialState {
  materials: Material[];
  activeMaterialId: string | null;
  filterText: string;
  structuredFilter: CatalogFilter | null;
  isLoading: boolean;
  loadMaterials: () => Promise<void>;
  addMaterial: (draft: MaterialDraft) => Promise<Material>;
  updateMaterial: (id: string, draft: MaterialDraft) => Promise<void>;
  deleteMaterial: (id: string) => Promise<void>;
  setActiveMaterial: (id: string | null) => void;
  setFilterText: (value: string) => void;
  setStructuredFilter: (value: CatalogFilter | null) => void;
  clearFilters: () => void;
}

export const useMaterialStore = create<MaterialState>((set) => ({
  materials: [],
  activeMaterialId: null,
  filterText: '',
  structuredFilter: null,
  isLoading: true,

  loadMaterials: async () => {
    let materials = await studioCalcDb.materials.orderBy('updatedAt').reverse().toArray();
    if (materials.length === 0) {
      const now = Date.now();
      const sampleImage = (background: string, accent: string, label: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 660"><rect width="900" height="660" fill="${background}"/><circle cx="680" cy="100" r="220" fill="${accent}" opacity=".38"/><path d="M0 470C190 390 260 560 420 470s280-40 480-150v340H0Z" fill="${accent}" opacity=".18"/><text x="56" y="590" fill="#111111" font-family="Arial" font-size="44" font-weight="700">${label}</text></svg>`)}`;
      const seedMaterials: Material[] = [
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'MO-110 / Smoked Oak', category: 'Veneer', finish: 'Woodgrain matte', widthMm: 2440, heightMm: 1220, sheetPrice: 4200, imageDataUrl: sampleImage('#d9c2a7', '#8b5e3c', 'SMOKED OAK'), notes: 'Warm grain for residential joinery.', createdAt: now - 3000, updatedAt: now - 3000 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'AX-204 / Chalk White', category: 'Acrylic', finish: 'High gloss', widthMm: 2440, heightMm: 1220, sheetPrice: 2850, imageDataUrl: sampleImage('#e5e5e1', '#ffffff', 'CHALK WHITE'), notes: 'Clean reflective white for kitchens.', createdAt: now - 2000, updatedAt: now - 2000 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'LM-078 / Ink Line', category: 'Laminate', finish: 'Soft matte', widthMm: 2440, heightMm: 1220, sheetPrice: 2200, imageDataUrl: sampleImage('#33312f', '#9b958c', 'INK LINE'), notes: 'Low sheen charcoal panel.', createdAt: now - 1000, updatedAt: now - 1000 },
      ];
      await studioCalcDb.materials.bulkPut(seedMaterials);
      materials = seedMaterials;
    }
    set({ materials, isLoading: false });
  },

  addMaterial: async (draft) => {
    const now = Date.now();
    const material: Material = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await studioCalcDb.materials.put(material);
    set((state) => ({ materials: [material, ...state.materials] }));
    return material;
  },

  updateMaterial: async (id, draft) => {
    const current = await studioCalcDb.materials.get(id);
    if (!current) throw new Error('Material not found.');
    const material: Material = {
      ...current,
      ...draft,
      id,
      updatedAt: Date.now(),
    };
    await studioCalcDb.materials.put(material);
    set((state) => ({ materials: state.materials.map((item) => item.id === id ? material : item) }));
  },

  deleteMaterial: async (id) => {
    await studioCalcDb.materials.delete(id);
    await studioCalcDb.sessions.where('materialId').equals(id).delete();
    set((state) => ({
      materials: state.materials.filter((material) => material.id !== id),
      activeMaterialId: state.activeMaterialId === id ? null : state.activeMaterialId,
    }));
  },

  setActiveMaterial: (activeMaterialId) => set({ activeMaterialId }),
  setFilterText: (filterText) => set({ filterText }),
  setStructuredFilter: (structuredFilter) => set({ structuredFilter }),
  clearFilters: () => set({ filterText: '', structuredFilter: null }),
}));

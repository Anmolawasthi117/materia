import { create } from 'zustand';
import { materiaDb } from '../db';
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
    let materials = await materiaDb.materials.orderBy('updatedAt').reverse().toArray();
    if (materials.length === 0) {
      const now = Date.now();
      const sampleImage = (background: string, accent: string, label: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 660"><rect width="900" height="660" fill="${background}"/><circle cx="680" cy="100" r="220" fill="${accent}" opacity=".38"/><path d="M0 470C190 390 260 560 420 470s280-40 480-150v340H0Z" fill="${accent}" opacity=".18"/><text x="56" y="590" fill="#111111" font-family="Arial" font-size="44" font-weight="700">${label}</text></svg>`)}`;
      const seedMaterials: Material[] = [
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'MO-110 / Smoked Oak', category: 'Veneer', finish: 'Woodgrain matte', widthMm: 2440, heightMm: 1220, sheetPrice: 4200, imageDataUrl: sampleImage('#d9c2a7', '#8b5e3c', 'SMOKED OAK'), previewUrl: '', notes: 'Warm grain for residential joinery.', createdAt: now - 3000, updatedAt: now - 3000 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'AX-204 / Chalk White', category: 'Acrylic', finish: 'High gloss', widthMm: 2440, heightMm: 1220, sheetPrice: 2850, imageDataUrl: sampleImage('#e5e5e1', '#ffffff', 'CHALK WHITE'), previewUrl: '', notes: 'Clean reflective white for kitchens.', createdAt: now - 2000, updatedAt: now - 2000 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'LM-078 / Ink Line', category: 'Laminate', finish: 'Soft matte', widthMm: 2440, heightMm: 1220, sheetPrice: 2200, imageDataUrl: sampleImage('#33312f', '#9b958c', 'INK LINE'), previewUrl: '', notes: 'Low sheen charcoal panel.', createdAt: now - 1000, updatedAt: now - 1000 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'HD-018 / Natural Core', category: 'HDHMR', finish: 'Raw substrate', widthMm: 2440, heightMm: 1220, sheetPrice: 1850, imageDataUrl: sampleImage('#b9a68e', '#e2d3ba', 'NATURAL CORE'), previewUrl: '', notes: '18mm substrate layer for cabinetry and wall backing.', createdAt: now - 900, updatedAt: now - 900 },
        { id: crypto.randomUUID(), materialType: 'panel', sku: 'PL-301 / Nordic Ash', category: 'Laminate', finish: 'Textured woodgrain', widthMm: 2440, heightMm: 1220, sheetPrice: 3150, imageDataUrl: sampleImage('#c9bda9', '#f3eadb', 'NORDIC ASH'), previewUrl: '', notes: 'Light wood look for wardrobes and feature walls.', createdAt: now - 800, updatedAt: now - 800 },
        { id: crypto.randomUUID(), materialType: 'tile', sku: 'PT-600 / Concrete Cloud', category: 'Porcelain tile', finish: 'Matt stone look', widthMm: 1200, heightMm: 600, sheetPrice: 1650, imageDataUrl: sampleImage('#b8b6af', '#e8e5dc', 'CONCRETE CLOUD'), previewUrl: '', notes: 'Large-format porcelain tile for floors and statement walls.', createdAt: now - 700, updatedAt: now - 700 },
        { id: crypto.randomUUID(), materialType: 'tile', sku: 'CT-300 / Olive Grid', category: 'Ceramic tile', finish: 'Satin glazed', widthMm: 300, heightMm: 300, sheetPrice: 85, imageDataUrl: sampleImage('#87907c', '#c9d0bd', 'OLIVE GRID'), previewUrl: '', notes: 'Compact ceramic tile for backsplashes and niches.', createdAt: now - 600, updatedAt: now - 600 },
        { id: crypto.randomUUID(), materialType: 'tile', sku: 'ST-600 / Terra Vein', category: 'Stone tile', finish: 'Honed natural stone', widthMm: 600, heightMm: 600, sheetPrice: 540, imageDataUrl: sampleImage('#a98369', '#e2c4a8', 'TERRA VEIN'), previewUrl: '', notes: 'Warm stone tile for premium bathrooms and entryways.', createdAt: now - 500, updatedAt: now - 500 },
      ];
      await materiaDb.materials.bulkPut(seedMaterials);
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
      await materiaDb.materials.put(material);
    set((state) => ({ materials: [material, ...state.materials] }));
    return material;
  },

  updateMaterial: async (id, draft) => {
      const current = await materiaDb.materials.get(id);
    if (!current) throw new Error('Material not found.');
    const material: Material = {
      ...current,
      ...draft,
      id,
      updatedAt: Date.now(),
    };
      await materiaDb.materials.put(material);
    set((state) => ({ materials: state.materials.map((item) => item.id === id ? material : item) }));
  },

  deleteMaterial: async (id) => {
    await materiaDb.materials.delete(id);
    await materiaDb.sessions.where('materialId').equals(id).delete();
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

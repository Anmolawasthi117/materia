export type DimensionUnit = 'mm' | 'in' | 'ft' | 'm';
export type MaterialType = 'panel' | 'tile';

export interface Material {
  id: string;
  materialType: MaterialType;
  sku: string;
  category: string;
  finish: string;
  widthMm: number;
  heightMm: number;
  sheetPrice: number;
  imageDataUrl: string;
  notes: string;
  createdAt: number;
  updatedAt: number;
}

export type MaterialDraft = Omit<Material, 'id' | 'createdAt' | 'updatedAt'>;

export interface CalcInputs {
  roomLength: number;
  roomHeight: number;
  wallCount: number;
  widthUnit: DimensionUnit;
  heightUnit: DimensionUnit;
  laborRatePerPanel: number;
}

export interface QuoteResult {
  wallAreaSqM: number;
  panelAreaSqM: number;
  pieceCount: number;
  materialCost: number;
  laborCost: number;
  grandTotal: number;
}

export interface QuoteSession {
  id: string;
  materialId: string;
  title: string;
  inputs: CalcInputs;
  result: QuoteResult;
  createdAt: number;
  updatedAt: number;
}

export interface CatalogFilter {
  keywords: string[];
  categories: string[];
  finishes: string[];
  minPrice: number | null;
  maxPrice: number | null;
  sortBy: 'price' | 'sku' | 'recent' | null;
  sortOrder: 'asc' | 'desc';
}

export interface WorkspacePayload {
  version: 1;
  exportedAt: string;
  materials: Material[];
  sessions: QuoteSession[];
  settings?: {
    groqApiKey?: string;
    preferredUnit?: DimensionUnit;
  };
}

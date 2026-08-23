export type DimensionUnit = 'mm' | 'in' | 'ft';

export interface Material {
  id: string;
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
  unit: DimensionUnit;
  wastagePercent: number;
  substrateEnabled: boolean;
  substrateSheetPrice: number;
  edgeBandingRatePerMeter: number;
  laborRatePerSheet: number;
}

export interface QuoteResult {
  wallAreaSqM: number;
  usableAreaSqM: number;
  sheetCount: number;
  substrateSheetCount: number;
  edgeBandingMeters: number;
  materialCost: number;
  substrateCost: number;
  edgeBandingCost: number;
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

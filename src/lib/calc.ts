import type { CalcInputs, DimensionUnit, Material, QuoteResult } from '../types';

export const DEFAULT_SHEET_WIDTH_MM = 2440;
export const DEFAULT_SHEET_HEIGHT_MM = 1220;
export const SQUARE_FEET_PER_SQUARE_METER = 10.7639104167;

/** Convert a user-entered linear dimension into the millimetre unit used internally. */
export function toMillimeters(value: number, unit: DimensionUnit): number {
  if (unit === 'in') return value * 25.4;
  if (unit === 'ft') return value * 304.8;
  if (unit === 'm') return value * 1000;
  return value;
}

/** Convert an internal millimetre value into the selected user-facing linear unit. */
export function fromMillimeters(value: number, unit: DimensionUnit): number {
  if (unit === 'in') return value / 25.4;
  if (unit === 'ft') return value / 304.8;
  return value / 1000;
}

/** Convert a square-metre area to square feet for customer-friendly display. */
export function toSquareFeet(areaSqM: number): number {
  return Math.max(0, areaSqM) * SQUARE_FEET_PER_SQUARE_METER;
}

/** Calculate panel quantity and the complete quotation using the StudioCalc core formula. */
export function calculateQuote(material: Material, inputs: CalcInputs): QuoteResult {
  const roomLengthMm = Math.max(0, toMillimeters(inputs.roomLength, inputs.widthUnit));
  const roomHeightMm = Math.max(0, toMillimeters(inputs.roomHeight, inputs.heightUnit));
  const wallCount = Math.max(1, Math.round(inputs.wallCount || 1));
  const wallAreaSqMm = roomLengthMm * roomHeightMm * wallCount;
  const panelWidthMm = material.widthMm || DEFAULT_SHEET_WIDTH_MM;
  const panelHeightMm = material.heightMm || DEFAULT_SHEET_HEIGHT_MM;
  const panelAreaSqMm = panelWidthMm * panelHeightMm;
  const pieceCount = panelAreaSqMm > 0 ? Math.ceil(wallAreaSqMm / panelAreaSqMm) : 0;
  const materialCost = pieceCount * Math.max(0, material.sheetPrice);
  const laborCost = pieceCount * Math.max(0, inputs.laborRatePerPanel);

  return {
    wallAreaSqM: wallAreaSqMm / 1_000_000,
    panelAreaSqM: panelAreaSqMm / 1_000_000,
    pieceCount,
    materialCost,
    laborCost,
    grandTotal: materialCost + laborCost,
  };
}

/** Format a numeric amount as an Indian Rupee currency string for the UI. */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

/** Format measurements and counts with a compact Indian number locale. */
export function formatNumber(value: number, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits }).format(value || 0);
}

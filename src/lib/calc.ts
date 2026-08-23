import type { CalcInputs, Material, QuoteResult } from '../types';

export const DEFAULT_SHEET_WIDTH_MM = 2440;
export const DEFAULT_SHEET_HEIGHT_MM = 1220;

/** Convert a user-entered dimension into the millimetre unit used by the calculator. */
export function toMillimeters(value: number, unit: CalcInputs['unit']): number {
  if (unit === 'in') return value * 25.4;
  if (unit === 'ft') return value * 304.8;
  return value;
}

/** Calculate sheet quantities and the complete quotation breakdown for one material. */
export function calculateQuote(material: Material, inputs: CalcInputs): QuoteResult {
  const roomLengthMm = Math.max(0, toMillimeters(inputs.roomLength, inputs.unit));
  const roomHeightMm = Math.max(0, toMillimeters(inputs.roomHeight, inputs.unit));
  const wallCount = Math.max(1, Math.round(inputs.wallCount || 1));
  const wallAreaSqMm = roomLengthMm * roomHeightMm * wallCount;
  const wastageMultiplier = 1 + Math.max(0, inputs.wastagePercent) / 100;
  const usableAreaSqMm = wallAreaSqMm * wastageMultiplier;
  const sheetWidthMm = material.widthMm || DEFAULT_SHEET_WIDTH_MM;
  const sheetHeightMm = material.heightMm || DEFAULT_SHEET_HEIGHT_MM;
  const sheetAreaSqMm = sheetWidthMm * sheetHeightMm;
  const sheetCount = sheetAreaSqMm > 0 ? Math.ceil(usableAreaSqMm / sheetAreaSqMm) : 0;
  const edgeBandingMeters = ((roomLengthMm + roomHeightMm) * 2 * wallCount) / 1000;
  const substrateSheetCount = inputs.substrateEnabled ? sheetCount : 0;
  const materialCost = sheetCount * Math.max(0, material.sheetPrice);
  const substrateCost = substrateSheetCount * Math.max(0, inputs.substrateSheetPrice);
  const edgeBandingCost = edgeBandingMeters * Math.max(0, inputs.edgeBandingRatePerMeter);
  const laborCost = sheetCount * Math.max(0, inputs.laborRatePerSheet);

  return {
    wallAreaSqM: wallAreaSqMm / 1_000_000,
    usableAreaSqM: usableAreaSqMm / 1_000_000,
    sheetCount,
    substrateSheetCount,
    edgeBandingMeters,
    materialCost,
    substrateCost,
    edgeBandingCost,
    laborCost,
    grandTotal: materialCost + substrateCost + edgeBandingCost + laborCost,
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

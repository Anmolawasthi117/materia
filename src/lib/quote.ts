import type { CalcInputs, Material, QuoteResult } from '../types';
import { formatCurrency, formatNumber, toSquareFeet } from './calc';

/** Build a customer-friendly text summary from the verified quotation result. */
export function buildQuoteText(material: Material, inputs: CalcInputs, result: QuoteResult): string {
  const widthUnit = inputs.widthUnit === 'in' ? 'inch' : inputs.widthUnit === 'm' ? 'meter' : 'ft';
  const heightUnit = inputs.heightUnit === 'in' ? 'inch' : inputs.heightUnit === 'm' ? 'meter' : 'ft';
  const pieceLabel = material.materialType === 'tile' ? 'tile' : 'panel';

  return [
    'MATERIA QUOTATION',
    '=================',
    `Date: ${new Date().toLocaleDateString('en-IN')}`,
    `Material: ${material.sku}`,
    `Category: ${material.category}`,
    `Finish: ${material.finish}`,
    '',
    'PROJECT DETAILS',
    `Wall size: ${inputs.roomLength} ${widthUnit} x ${inputs.roomHeight} ${heightUnit}`,
    `Number of walls: ${inputs.wallCount}`,
    `Total wall area: ${formatNumber(toSquareFeet(result.wallAreaSqM), 2)} sq ft`,
    '',
    'COST BREAKDOWN',
    `${pieceLabel[0].toUpperCase()}${pieceLabel.slice(1)} quantity: ${result.pieceCount}`,
    `Material cost: ${formatCurrency(result.materialCost)}`,
    `Overall fitting labour: ${formatCurrency(result.laborCost)}`,
    `GRAND TOTAL: ${formatCurrency(result.grandTotal)}`,
    '',
    `Formula: ${result.pieceCount} ${pieceLabel}(s) x ${formatCurrency(material.sheetPrice)} + fixed overall fitting labour`,
    'Openings, special cuts, transport, taxes, and site conditions are not included.',
  ].join('\n');
}

/** Download a plain-text quotation that can be opened or forwarded from any device. */
export function downloadQuote(material: Material, inputs: CalcInputs, result: QuoteResult): void {
  const blob = new Blob([buildQuoteText(material, inputs, result)], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const safeSku = material.sku.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'quote';
  anchor.href = url;
  anchor.download = `materia-${safeSku}-quote.txt`;
  anchor.click();
  URL.revokeObjectURL(url);
}
